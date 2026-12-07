/*!
 * lifetime-reading.js — the free layer of the Lifetime Love report.
 *
 * The result page prints the love summary, the spouse star, the peach blossom
 * and the wave line before anyone pays — all of that is generated here from
 * Lifetime.compute() output. The six paid chapters are built on the server
 * (netlify/functions/lib/lifetime-reading.js) and are not present in this file
 * or anywhere else under assets/js/.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./reading.js'), require('./josa.js'));
  else root.LifetimeReading = factory(root.Reading, root.Josa);
})(typeof self !== 'undefined' ? self : this, function (Reading, Josa) {
  'use strict';

  var josa = Josa.josa;

  function peachLabel(p) {
    if (!p) return '';
    return (p.branchKo || '') + '(' + (p.branchHanja || '') + ')';
  }

  function freeTeaser(data, chart, lang) {
    var ko = lang === 'ko';
    var arch = Reading.archetype(chart.dayMaster.stem, lang);
    var spouse = data.spouse;
    var waveLine;
    if (!data.waveCount) {
      waveLine = ko ? '아주 강한 연애 파동은 뚜렷하지 않고, 대신 오래 쌓는 쪽에 힘이 있습니다.'
        : 'No single overwhelming window stands out; your love life is built by accumulation rather than by lightning.';
    } else if (data.waveCount === 1) {
      waveLine = ko ? '인생에 큰 연애 파동이 한 번, ' + data.firstWave.fromAge + '세 무렵에 들어옵니다.'
        : 'One strong love window in this life, opening around age ' + data.firstWave.fromAge + '.';
    } else {
      waveLine = ko ? '인생에 큰 연애 파동이 ' + data.waveCount + '번, 첫 번째는 ' + data.firstWave.fromAge + '세 무렵입니다.'
        : data.waveCount + ' strong love windows in this life, the first around age ' + data.firstWave.fromAge + '.';
    }
    var spouseLine = ko
      ? josa(spouse.male ? '여성 배우자상' : '남성 배우자상', '을', '를') + ' 보는 별은 ' + spouse.labelKo + '(' + spouse.godKo + ')입니다. ' +
        (spouse.count ? '사주에 ' + spouse.count + '번 나오니, 인연이 들어올 문이 여러 개 열려 있습니다.'
          : '사주에 거의 없어서, 좋은 사람을 알아보는 감각을 일부러 길러야 합니다.')
      : 'Read with a ' + (spouse.male ? 'male' : 'female') + ' orientation, your spouse star is the ' + spouse.labelEn + ' (' + spouse.godEn + '), and it appears ' + (spouse.count ? spouse.count + ' time' + (spouse.count > 1 ? 's' : '') : 'barely at all') + '.';
    var peachName = ko ? peachLabel(data.peach) : '';
    var peachLine = data.peach.present
      ? (ko ? josa('도화 ' + peachName, '이', '가') + ' 사주에 있어 사람을 끄는 힘이 기본 장착되어 있습니다.'
        : 'Your chart carries the peach blossom ' + data.peach.branchHanja + ', so the pull is installed at the factory.')
      : (ko ? '도화는 크게 드러나지 않았습니다. 첫눈에 끄는 타입이 아니라, 알수록 매력이 올라가는 쪽입니다.'
        : 'The peach blossom is not prominent, so you are the kind who becomes attractive rather than arrives attractive.');

    return {
      archetypeName: arch.name,
      loveSummary: arch.love,
      spouseLine: spouseLine,
      peachLine: peachLine,
      waveLine: waveLine,
      waveCount: data.waveCount,
      chips: [
        (ko ? spouse.labelKo : spouse.labelEn) + ' ×' + spouse.count,
        (ko ? '도화 ' : 'Peach ') + data.peach.branchHanja,
        (data.daewoon.forward ? (ko ? '대운 순행' : 'Forward cycles') : (ko ? '대운 역행' : 'Backward cycles'))
      ]
    };
  }

  return {
    freeTeaser: freeTeaser,
  };
});
