/*!
 * josa.js — Korean particles (조사) and list conjunctions.
 *
 * A Korean particle changes shape with the final consonant (받침) of the word
 * in front of it: 목이 / 화가, 목과 / 화와, 목으로 / 화로. Report copy is
 * assembled at run time from element names (목·화·토·금·수), ten-god names
 * (비견 … 정인), archetype names and branch names, so the particle has to be
 * chosen from the last syllable of the word actually printed — never fixed.
 *
 *   Josa.josa('목', '이', '가')        → '목이'
 *   Josa.josa('화', '이', '가')        → '화가'
 *   Josa.josa('칠살', '으로', '로')     → '칠살로'   (ㄹ 받침 takes 로)
 *   Josa.joinKo(['목', '화'])         → '목과 화'
 *   Josa.joinKo(['목', '화', '토'])    → '목, 화와 토'
 *
 * Pure functions, no dependencies; the same file loads in the browser
 * (window.Josa) and in the Node/browser test runner.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Josa = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Korean readings of the hanja the app prints (stems, branches, elements),
  // so a particle after '未' or '辛' matches how the character is read aloud.
  var HANJA_READING = {
    '甲': '갑', '乙': '을', '丙': '병', '丁': '정', '戊': '무',
    '己': '기', '庚': '경', '辛': '신', '壬': '임', '癸': '계',
    '子': '자', '丑': '축', '寅': '인', '卯': '묘', '辰': '진', '巳': '사',
    '午': '오', '未': '미', '申': '신', '酉': '유', '戌': '술', '亥': '해',
    '木': '목', '火': '화', '土': '토', '金': '금', '水': '수',
    '陽': '양', '陰': '음'
  };

  // A digit is read aloud with or without a final consonant:
  // 영(ㅇ) 일(ㄹ) 이 삼(ㅁ) 사 오 육(ㄱ) 칠(ㄹ) 팔(ㄹ) 구.
  var DIGIT_FINAL = { '0': true, '1': true, '2': false, '3': true, '4': false,
    '5': false, '6': true, '7': true, '8': true, '9': false };

  // Latin letters in Korean letter names: L 엘, M 엠, N 엔, R 알 end in a
  // consonant; the rest (에이, 비, 씨 …) do not.
  var LATIN_FINAL = { L: true, M: true, N: true, R: true };

  // The last character that is actually pronounced: trailing spaces, quotes,
  // brackets and full stops do not change the particle.
  function tail(word) {
    var s = String(word == null ? '' : word);
    for (var i = s.length - 1; i >= 0; i--) {
      var c = s.charAt(i);
      if (/[가-힣]/.test(c)) return c;
      if (/[\u4E00-\u9FFF]/.test(c)) return c;
      if (/[0-9]/.test(c)) return c;
      if (/[A-Za-z]/.test(c)) return c;
    }
    return '';
  }

  // 0 = no final consonant, otherwise the jongseong index (8 = ㄹ).
  function jong(word) {
    var c = tail(word);
    if (!c) return 0;
    var code = c.charCodeAt(0);
    if (code >= 0xAC00 && code <= 0xD7A3) return (code - 0xAC00) % 28;
    if (c >= '0' && c <= '9') return DIGIT_FINAL[c] ? 1 : 0;
    if (/[A-Za-z]/.test(c)) return LATIN_FINAL[c.toUpperCase()] ? 1 : 0;
    if (HANJA_READING[c]) return jong(HANJA_READING[c]);
    return 0;
  }

  function hasFinal(word) { return jong(word) !== 0; }

  // Attach a particle pair: the first form after a final consonant, the second
  // after a vowel. '으로/로' is the one pair with a third case — a ㄹ final
  // consonant also takes 로 (칠살로, 서울로).
  function josa(word, withFinal, withoutFinal) {
    var w = String(word == null ? '' : word);
    var takeWith = hasFinal(w);
    if (withFinal === '으로' && jong(w) === 8) takeWith = false;
    return w + (takeWith ? withFinal : withoutFinal);
  }

  // A Korean list: one item bare, two joined by 과/와, three or more by commas
  // with the final pair joined by 과/와 (목, 화와 토).
  function joinKo(list, withFinal, withoutFinal) {    var arr = [];
    (list || []).forEach(function (x) {
      if (x != null && String(x) !== '') arr.push(String(x));
    });
    if (!arr.length) return '';
    if (arr.length === 1) return arr[0];
    var wf = withFinal || '과';
    var wof = withoutFinal || '와';
    if (arr.length === 2) return josa(arr[0], wf, wof) + ' ' + arr[1];
    return arr.slice(0, -2).join(', ') + ', ' + josa(arr[arr.length - 2], wf, wof) + ' ' + arr[arr.length - 1];
  }

  // Just the particle, for text that keeps its own brackets or spacing:
  // 상관(傷官) + part('상관','으로','로') → '으로'.
  function part(word, withFinal, withoutFinal) {
    var w = String(word == null ? '' : word);
    var full = josa(w, withFinal, withoutFinal);
    return full.slice(w.length);
  }

  return {
    hasFinal: hasFinal,
    jong: jong,
    josa: josa,
    part: part,
    joinKo: joinKo,
    // Readable aliases: Josa.pick chooses a particle, Josa.list joins a list.
    pick: josa,
    list: joinKo
  };
});
