/**
 * Ultimate Music API - shared configuration and constants.
 *
 * This project was built by studying, updating and merging the approaches of
 * 20+ open-source music API projects (see README Credits). All endpoints
 * below were re-verified live before shipping.
 */

const SAAVN = {
  API_BASE: 'https://www.jiosaavn.com/api.php',
  DES_KEY: '38346591',
  // Encrypted CDN links decrypt to ..._96.mp4; other qualities are served by
  // swapping the bitrate segment (320 only exists when more_info["320kbps"]).
  BITRATES: [320, 160, 96, 48, 12],
  IMAGE_SIZES: ['50x50', '150x150', '500x500'],
};

const YOUTUBE = {
  INNERTUBE_BASE: 'https://music.youtube.com/youtubei/v1',
  // Public keys embedded in YouTube's own web clients (not secrets).
  WEB_REMIX_KEY: 'AIzaSyC9XL3ZjWddXya6X74dJoCTL-WEYFDNX30',
  CLIENTS: [
    { name: 'WEB_REMIX', clientVersion: '1.20241126.01.00', key: 'AIzaSyC9XL3ZjWddXya6X74dJoCTL-WEYFDNX30', host: 'music.youtube.com' },
    { name: 'ANDROID_MUSIC', clientVersion: '6.42.52', androidSdkVersion: 33, osName: 'Android', osVersion: '13', key: 'AIzaSyC9XL3ZjWddXya6X74dJoCTL-WEYFDNX30', host: 'music.youtube.com' },
    { name: 'IOS', clientVersion: '19.45.4', key: 'AIzaSyB-63vPrdThhKuerbB2N_l7Kwwcxj6yUAc', host: 'www.youtube.com' },
  ],
};

const VERSION = '1.0.0';

module.exports = { SAAVN, YOUTUBE, VERSION };
