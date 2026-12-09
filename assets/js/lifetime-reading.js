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

  // "27세" or "27~29세" — the age span of a window, in the reader's language.
  function ageSpan(w, ko) {
    if (w.fromAge === w.toAge) return ko ? w.fromAge + '세' : 'age ' + w.fromAge;
    return ko ? w.fromAge + '~' + w.toAge + '세' : 'ages ' + w.fromAge + '~' + w.toAge;
  }

  function freeTeaser(data, chart, lang) {
    var ko = lang === 'ko';
    var arch = Reading.archetype(chart.dayMaster.stem, lang);
    var spouse = data.spouse;
    var waveLine;
    if (!data.waveCount) {
      waveLine = ko ? '연애운이 크게 몰리는 해는 드물고, 대신 매일의 선택으로 관계를 쌓는 사주입니다.'
        : 'No single year carries a romance surge; this chart builds love through daily choice.';
    } else {
      waveLine = ko ? '연애운이 열리는 시기가 ' + data.waveCount + '번 있고, 첫 문은 ' + ageSpan(data.firstWave, true) + ' 무렵에 열립니다.'
        : data.waveCount + ' love windows open in this life — the first around ' + ageSpan(data.firstWave, false) + '.';
    }
    // Marriage luck is a narrower reading of the same years: only the windows
    // where the signals pile up. A reader with none hears that plainly.
    var marriageLine;
    if (!data.marriageCount) {
      marriageLine = ko ? '결혼운이 유난히 몰리는 구간은 따로 없습니다. 관계가 깊어지는 속도로 천천히 무르익는 쪽이에요.'
        : 'No window carries unusually strong marriage luck — yours ripens at the pace the bond deepens.';
    } else {
      var spans = data.marriageWaves.slice(0, 3).map(function (w) { return ageSpan(w, ko); }).join(', ');
      marriageLine = ko ? '결혼운이 들어오는 시기는 ' + spans + '입니다.'
        : 'Marriage-luck windows: ' + spans + '.';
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
      marriageLine: marriageLine,
      marriageCount: data.marriageCount,
      marriageWaves: data.marriageWaves.slice(0, 3).map(function (w) {
        return { fromAge: w.fromAge, toAge: w.toAge, fromYear: w.fromYear, toYear: w.toYear, label: ageSpan(w, ko) };
      }),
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
