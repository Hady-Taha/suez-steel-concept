/**
 * All imagery is the company's own photography, referenced from the current
 * live site. To self-host, copy the files into /public/media and change BASE.
 */
const BASE = 'https://solbmisr.com/Content/assets/'
const a = (path) => BASE + path

export const assets = {
  logo: a('images/ssc%203D.png'),
  brandStrip: a('images/english.png'),

  hero: a('images/slides/DSC_3655.jpg'),
  heroDay: a('images/slides/DSC_1464%20copy.jpg'),

  about: a('images/RM3.jpg'),
  vision: a('img/Web/Plant/SMP2.JPG'),
  milestone: a('img/Web/rm3-pres.jpg'),

  group: {
    solbmisr: a('images/home/solbmisr.jpg'),
    suezsteel: a('images/home/suez-steel-logo.jpg'),
    hadidna: a('images/home/hadidna.jpg'),
  },

  process: {
    reduction: a('img/Web/Plant/drp.jpg'),
    melting: a('img/Web/Plant/SMP2.JPG'),
    casting: a('img/Web/Prodact/billets/DSC_6116.jpg'),
    rolling: a('img/Web/Plant/RM.JPG'),
    cutbend: a('img/Web/Plant/cut.jpg'),
  },

  products: {
    rebars: a('img/Web/Prodact/Rebars/IMG_9217.jpg'),
    coils: a('img/Web/Prodact/4.JPG'),
    spool: a('img/Web/Prodact/3.JPG'),
    billets: a('img/Web/Prodact/1.jpg'),
    cutbend: a('img/Web/Prodact/IMG_7518.JPG'),
    dolomite: a('img/Web/Prodact/HYDRATED-LIME.jpg'),
  },
}

export const VIDEO_ID = 'vUAoeMU0Gxw'
