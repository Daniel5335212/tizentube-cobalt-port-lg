/**
 * Preferência de codec de vídeo.
 *
 * O YouTube escolhe o formato com base no que o navegador diz suportar. Aqui
 * interceptamos as três APIs de detecção e "escondemos" os codecs que o usuário
 * não quer. O player então usa o próximo melhor formato disponível.
 *
 *  - auto : nada é filtrado (comportamento original).
 *  - h264 : esconde VP9 e AV1  -> AVC/H.264 (geralmente até 1080p).
 *  - vp9  : esconde só o AV1   -> VP9 quando existir, senão cai para AVC.
 *
 * Este módulo precisa ser importado ANTES dos scripts do YouTube consultarem
 * o suporte a codecs, por isso é o primeiro import do userScript.
 */
import { configRead } from './config.js';

export type VideoCodecPref = 'auto' | 'h264' | 'vp9';

const VP9_RE = /\b(vp9|vp09)\b|vp09\./i;
const AV1_RE = /\bav01\b|\bav1\b/i;

function isBlocked(type: unknown): boolean {
  if (typeof type !== 'string') return false;

  let pref: VideoCodecPref;
  try {
    pref = configRead('videoCodec') as VideoCodecPref;
  } catch {
    return false;
  }

  switch (pref) {
    case 'h264':
      return VP9_RE.test(type) || AV1_RE.test(type);
    case 'vp9':
      return AV1_RE.test(type);
    default:
      return false;
  }
}

function hookMediaSource() {
  const MS = window.MediaSource;
  if (!MS || typeof MS.isTypeSupported !== 'function') return;

  const original = MS.isTypeSupported.bind(MS);
  MS.isTypeSupported = (type: string) =>
    isBlocked(type) ? false : original(type);
}

function hookCanPlayType() {
  const proto = window.HTMLMediaElement?.prototype;
  if (!proto || typeof proto.canPlayType !== 'function') return;

  const original = proto.canPlayType;
  proto.canPlayType = function (this: HTMLMediaElement, type: string) {
    return isBlocked(type) ? '' : original.call(this, type);
  };
}

function hookMediaCapabilities() {
  const mc = navigator.mediaCapabilities;
  if (!mc || typeof mc.decodingInfo !== 'function') return;

  const original = mc.decodingInfo.bind(mc);
  mc.decodingInfo = (config: MediaDecodingConfiguration) => {
    if (isBlocked(config?.video?.contentType)) {
      return Promise.resolve({
        supported: false,
        smooth: false,
        powerEfficient: false,
        keySystemAccess: null,
        configuration: config
      });
    }
    return original(config);
  };
}

try {
  hookMediaSource();
  hookCanPlayType();
  hookMediaCapabilities();
} catch (err) {
  console.error('[codec] failed to install codec filter:', err);
}
