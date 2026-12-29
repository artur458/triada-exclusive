// Реклама Google AdSense. Пока ADSENSE_CLIENT пустой, на сайте никакой рекламы нет.
const ADSENSE_CLIENT = '';   // ваш ID издателя из AdSense, вида ca-pub-1234567890123456
const ADSENSE_SLOT = '';     // номер рекламного блока (только цифры), появится после одобрения сайта

(() => {
  if (!/^ca-pub-\d{10,}$/.test(ADSENSE_CLIENT)) return;

  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
  document.head.append(script);

  if (!/^\d+$/.test(ADSENSE_SLOT)) return;
  // один блок после каталога: не закрывает товары и кнопки, без всплывающих окон
  const box = document.getElementById('ad');
  box.hidden = false;
  const unit = box.querySelector('ins');
  unit.dataset.adClient = ADSENSE_CLIENT;
  unit.dataset.adSlot = ADSENSE_SLOT;
  (window.adsbygoogle = window.adsbygoogle || []).push({});
})();
