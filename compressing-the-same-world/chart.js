(() => {
  'use strict';

  // Each pair contains cumulative gains for the full native target and the true exit.
  const measurements = [
    { model: 'Pythia-160M', five: [2.57, 1.67], six: [3.78, 2.61] },
    { model: 'SmolLM2-1.7B', five: [2.87, 2.61], six: [4.00, 3.67] },
    { model: 'Qwen3-4B', five: [2.69, 2.49], six: [4.08, 3.82] },
    { model: 'iVideoGPT-138M', five: [81.53, -20.36], six: [104.31, -23.22] },
    { model: 'iVideoGPT-436M', five: [77.97, -32.02], six: [100.85, -37.52] }
  ];

  const copy = {
    en: {
      title: 'Bits saved by keeping history',
      window: 'Number of events scored',
      five: '5 events',
      six: '6 events',
      native: 'Full native target',
      choice: 'Correct exit among three',
      model: 'Frozen model',
      shorterNative: 'Native',
      shorterChoice: 'Exit',
      caption: 'Mean cumulative gain across 558 sequences. Positive values mean that observing earlier outcomes saved bits.',
      fiveScope: 'Five events end at frame 16, within the video models’ pretraining clip length.',
      sixScope: 'The sixth event ends at frame 19, beyond the video models’ 16-frame pretraining clips.',
      target: 'The native target is one position token for language models and 16 visual tokens for iVideoGPT. The exit decision is shared.'
    },
    zh: {
      title: '保留历史能省多少比特？',
      window: '纳入计算的事件数',
      five: '5 个事件',
      six: '6 个事件',
      native: '完整原生预测目标',
      choice: '在三个出口中选中真实出口',
      model: '冻结模型',
      shorterNative: '原生',
      shorterChoice: '出口',
      caption: '558 串事件的平均累计收益。正值表示看到先前结局后省下了比特。',
      fiveScope: '前五个事件止于第 16 帧，处于视频模型的预训练片长内。',
      sixScope: '第六个事件止于第 19 帧，超过视频模型 16 帧的预训练片长。',
      target: '语言模型预测一个位置词元，iVideoGPT 预测 16 个视觉词元。两类模型回答相同的三选一出口问题。'
    }
  };

  const lower = -40;
  const upper = 120;
  const ticks = [lower, 0, 40, 80, upper];
  const position = value => ((value - lower) / (upper - lower)) * 100;
  const signed = value => (value < 0 ? '−' : '+') + Math.abs(value).toFixed(2);
  const tickLabel = value => value === 0 ? '0' : (value < 0 ? '−' : '+') + Math.abs(value);
  const language = () => document.documentElement.lang.toLowerCase().startsWith('zh') ? 'zh' : 'en';

  function ticksMarkup() {
    return ticks.map(value =>
      '<span class="hc-tick' + (value === 0 ? ' hc-tick-zero' : '') + '" style="left:' + position(value) + '%">' + tickLabel(value) + '</span>'
    ).join('');
  }

  function bar(value, metric) {
    const start = Math.min(position(0), position(value));
    const length = Math.abs(position(value) - position(0));
    return '<span class="hc-bar hc-' + metric + '" style="left:' + start + '%;width:' + length + '%"></span>';
  }

  function rowsMarkup(period) {
    return measurements.map(({ model, [period]: [native, choice] }) => (
      '<div class="hc-row" role="row">' +
        '<span role="rowheader" class="hc-name">' + model + '</span>' +
        '<span class="hc-plot" aria-hidden="true">' +
          bar(native, 'native') + bar(choice, 'choice') + '</span>' +
        '<span role="cell" class="hc-value hc-native">' + signed(native) + '</span>' +
        '<span role="cell" class="hc-value hc-choice">' + signed(choice) + '</span>' +
      '</div>'
    )).join('');
  }

  function mount() {
    const host = document.getElementById('history-chart');
    if (!host) return;

    let period = 'five';
    let labels;
    function select(next) {
      period = next;
      for (const button of host.querySelectorAll('[data-period]')) {
        button.setAttribute('aria-pressed', String(button.dataset.period === period));
      }
      host.querySelector('.hc-body').innerHTML = rowsMarkup(period);
      host.querySelector('.hc-window-note').textContent = labels[period + 'Scope'];
    }

    function render() {
      labels = copy[language()];
      const buttons = ['five', 'six'].map(key =>
        '<button type="button" data-period="' + key + '">' + labels[key] + '</button>'
      ).join('');
      host.innerHTML =
        '<section class="hc-figure" aria-labelledby="hc-title">' +
          '<div class="hc-tools"><h3 id="hc-title">' + labels.title + '</h3>' +
            '<div class="hc-toggle" role="group" aria-label="' + labels.window + '">' + buttons + '</div></div>' +
          '<p class="hc-caption">' + labels.caption + '</p>' +
          '<div class="hc-legend" aria-hidden="true"><span class="hc-native">' + labels.native + '</span>' +
            '<span class="hc-choice">' + labels.choice + '</span></div>' +
          '<div class="hc-table" role="table" aria-labelledby="hc-title">' +
            '<div class="hc-head" role="row"><span role="columnheader">' + labels.model + '</span>' +
              '<span class="hc-axis" aria-hidden="true">' + ticksMarkup() + '</span>' +
              '<span role="columnheader" aria-label="' + labels.native + '" class="hc-short hc-native">' + labels.shorterNative + '</span>' +
              '<span role="columnheader" aria-label="' + labels.choice + '" class="hc-short hc-choice">' + labels.shorterChoice + '</span></div>' +
            '<div class="hc-body" role="rowgroup"></div>' +
          '</div>' +
          '<div class="hc-note"><span class="hc-window-note" aria-live="polite"></span> ' + labels.target + '</div>' +
        '</section>';
      select(period);
    }

    host.addEventListener('click', event => {
      const button = event.target.closest('button[data-period]');
      if (button && host.contains(button)) select(button.dataset.period);
    });
    window.addEventListener('projectlanguagechange', render);
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
