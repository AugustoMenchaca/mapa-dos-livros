/**
 * Banco de dados geográfico offline-first.
 * Mapeia o nome do idioma (em inglês, minúsculo) para a lista de países correspondentes.
 * Mantém a estrutura de dados idêntica à retornada pela REST Countries API para compatibilidade.
 */

const countriesDb = {
  portuguese: [
    {
      name: { common: "Brasil" },
      flags: { svg: "https://flagcdn.com/br.svg" },
      latlng: [-14.235, -51.9253],
      population: 212559417,
      region: "Americas"
    },
    {
      name: { common: "Portugal" },
      flags: { svg: "https://flagcdn.com/pt.svg" },
      latlng: [39.3999, -8.2245],
      population: 10305564,
      region: "Europe"
    },
    {
      name: { common: "Angola" },
      flags: { svg: "https://flagcdn.com/ao.svg" },
      latlng: [-11.2027, 17.8739],
      population: 32866268,
      region: "Africa"
    },
    {
      name: { common: "Moçambique" },
      flags: { svg: "https://flagcdn.com/mz.svg" },
      latlng: [-18.6657, 35.5296],
      population: 31255435,
      region: "Africa"
    },
    {
      name: { common: "Cabo Verde" },
      flags: { svg: "https://flagcdn.com/cv.svg" },
      latlng: [16.0021, -24.0132],
      population: 555988,
      region: "Africa"
    },
    {
      name: { common: "Guiné-Bissau" },
      flags: { svg: "https://flagcdn.com/gw.svg" },
      latlng: [11.8037, -15.1804],
      population: 1967998,
      region: "Africa"
    },
    {
      name: { common: "Timor-Leste" },
      flags: { svg: "https://flagcdn.com/tl.svg" },
      latlng: [-8.8742, 125.7275],
      population: 1318442,
      region: "Asia"
    },
    {
      name: { common: "São Tomé e Príncipe" },
      flags: { svg: "https://flagcdn.com/st.svg" },
      latlng: [0.1864, 6.6131],
      population: 219161,
      region: "Africa"
    },
    {
      name: { common: "Guiné Equatorial" },
      flags: { svg: "https://flagcdn.com/gq.svg" },
      latlng: [1.6508, 10.2679],
      population: 1402985,
      region: "Africa"
    }
  ],
  english: [
    {
      name: { common: "Estados Unidos" },
      flags: { svg: "https://flagcdn.com/us.svg" },
      latlng: [37.0902, -95.7129],
      population: 331002651,
      region: "Americas"
    },
    {
      name: { common: "Reino Unido" },
      flags: { svg: "https://flagcdn.com/gb.svg" },
      latlng: [55.3781, -3.436],
      population: 67886011,
      region: "Europe"
    },
    {
      name: { common: "Canadá" },
      flags: { svg: "https://flagcdn.com/ca.svg" },
      latlng: [56.1304, -106.3468],
      population: 38005238,
      region: "Americas"
    },
    {
      name: { common: "Austrália" },
      flags: { svg: "https://flagcdn.com/au.svg" },
      latlng: [-25.2744, 133.7751],
      population: 25499884,
      region: "Oceania"
    },
    {
      name: { common: "Nova Zelândia" },
      flags: { svg: "https://flagcdn.com/nz.svg" },
      latlng: [-40.9006, 174.886],
      population: 5084300,
      region: "Oceania"
    },
    {
      name: { common: "Irlanda" },
      flags: { svg: "https://flagcdn.com/ie.svg" },
      latlng: [53.4129, -8.2439],
      population: 4994724,
      region: "Europe"
    },
    {
      name: { common: "África do Sul" },
      flags: { svg: "https://flagcdn.com/za.svg" },
      latlng: [-30.5595, 22.9375],
      population: 59308690,
      region: "Africa"
    },
    {
      name: { common: "Índia" },
      flags: { svg: "https://flagcdn.com/in.svg" },
      latlng: [20.5937, 78.9629],
      population: 1380004385,
      region: "Asia"
    },
    {
      name: { common: "Singapura" },
      flags: { svg: "https://flagcdn.com/sg.svg" },
      latlng: [1.3521, 103.8198],
      population: 5685807,
      region: "Asia"
    }
  ],
  spanish: [
    {
      name: { common: "Espanha" },
      flags: { svg: "https://flagcdn.com/es.svg" },
      latlng: [40.4637, -3.7492],
      population: 47351595,
      region: "Europe"
    },
    {
      name: { common: "México" },
      flags: { svg: "https://flagcdn.com/mx.svg" },
      latlng: [23.6345, -102.5528],
      population: 128932753,
      region: "Americas"
    },
    {
      name: { common: "Argentina" },
      flags: { svg: "https://flagcdn.com/ar.svg" },
      latlng: [-38.4161, -63.6167],
      population: 45195777,
      region: "Americas"
    },
    {
      name: { common: "Colômbia" },
      flags: { svg: "https://flagcdn.com/co.svg" },
      latlng: [4.5709, -74.2973],
      population: 50882891,
      region: "Americas"
    },
    {
      name: { common: "Peru" },
      flags: { svg: "https://flagcdn.com/pe.svg" },
      latlng: [-9.19, -75.0152],
      population: 32971846,
      region: "Americas"
    },
    {
      name: { common: "Chile" },
      flags: { svg: "https://flagcdn.com/cl.svg" },
      latlng: [-35.6751, -71.543],
      population: 19116201,
      region: "Americas"
    },
    {
      name: { common: "Venezuela" },
      flags: { svg: "https://flagcdn.com/ve.svg" },
      latlng: [6.4238, -66.5897],
      population: 28435940,
      region: "Americas"
    },
    {
      name: { common: "Equador" },
      flags: { svg: "https://flagcdn.com/ec.svg" },
      latlng: [-1.8312, -78.1834],
      population: 17643054,
      region: "Americas"
    },
    {
      name: { common: "Guatemala" },
      flags: { svg: "https://flagcdn.com/gt.svg" },
      latlng: [15.7835, -90.2308],
      population: 16858333,
      region: "Americas"
    },
    {
      name: { common: "Cuba" },
      flags: { svg: "https://flagcdn.com/cu.svg" },
      latlng: [21.5218, -77.7812],
      population: 11326616,
      region: "Americas"
    },
    {
      name: { common: "Uruguai" },
      flags: { svg: "https://flagcdn.com/uy.svg" },
      latlng: [-32.5228, -55.7658],
      population: 3473727,
      region: "Americas"
    },
    {
      name: { common: "Bolívia" },
      flags: { svg: "https://flagcdn.com/bo.svg" },
      latlng: [-16.2902, -63.5887],
      population: 11673021,
      region: "Americas"
    }
  ],
  french: [
    {
      name: { common: "França" },
      flags: { svg: "https://flagcdn.com/fr.svg" },
      latlng: [46.2276, 2.2137],
      population: 67391582,
      region: "Europe"
    },
    {
      name: { common: "Bélgica" },
      flags: { svg: "https://flagcdn.com/be.svg" },
      latlng: [50.5039, 4.4699],
      population: 11555997,
      region: "Europe"
    },
    {
      name: { common: "Suíça" },
      flags: { svg: "https://flagcdn.com/ch.svg" },
      latlng: [46.8182, 8.2275],
      population: 8636896,
      region: "Europe"
    },
    {
      name: { common: "Mónaco" },
      flags: { svg: "https://flagcdn.com/mc.svg" },
      latlng: [43.7384, 7.4246],
      population: 39242,
      region: "Europe"
    },
    {
      name: { common: "Senegal" },
      flags: { svg: "https://flagcdn.com/sn.svg" },
      latlng: [14.4974, -14.4524],
      population: 16743930,
      region: "Africa"
    },
    {
      name: { common: "Costa do Marfim" },
      flags: { svg: "https://flagcdn.com/ci.svg" },
      latlng: [7.54, -5.5471],
      population: 26378274,
      region: "Africa"
    },
    {
      name: { common: "Madagascar" },
      flags: { svg: "https://flagcdn.com/mg.svg" },
      latlng: [-18.7669, 46.8691],
      population: 27691018,
      region: "Africa"
    }
  ],
  german: [
    {
      name: { common: "Alemanha" },
      flags: { svg: "https://flagcdn.com/de.svg" },
      latlng: [51.1657, 10.4515],
      population: 83166711,
      region: "Europe"
    },
    {
      name: { common: "Áustria" },
      flags: { svg: "https://flagcdn.com/at.svg" },
      latlng: [47.5162, 14.5501],
      population: 8901064,
      region: "Europe"
    },
    {
      name: { common: "Suíça" },
      flags: { svg: "https://flagcdn.com/ch.svg" },
      latlng: [46.8182, 8.2275],
      population: 8636896,
      region: "Europe"
    },
    {
      name: { common: "Luxemburgo" },
      flags: { svg: "https://flagcdn.com/lu.svg" },
      latlng: [49.8153, 6.1296],
      population: 632275,
      region: "Europe"
    },
    {
      name: { common: "Liechtenstein" },
      flags: { svg: "https://flagcdn.com/li.svg" },
      latlng: [47.141, 9.5209],
      population: 38128,
      region: "Europe"
    }
  ],
  italian: [
    {
      name: { common: "Itália" },
      flags: { svg: "https://flagcdn.com/it.svg" },
      latlng: [41.8719, 12.5674],
      population: 59554023,
      region: "Europe"
    },
    {
      name: { common: "Suíça" },
      flags: { svg: "https://flagcdn.com/ch.svg" },
      latlng: [46.8182, 8.2275],
      population: 8636896,
      region: "Europe"
    },
    {
      name: { common: "San Marino" },
      flags: { svg: "https://flagcdn.com/sm.svg" },
      latlng: [43.9424, 12.4578],
      population: 33938,
      region: "Europe"
    },
    {
      name: { common: "Vaticano" },
      flags: { svg: "https://flagcdn.com/va.svg" },
      latlng: [41.9029, 12.4534],
      population: 825,
      region: "Europe"
    }
  ],
  russian: [
    {
      name: { common: "Rússia" },
      flags: { svg: "https://flagcdn.com/ru.svg" },
      latlng: [60.0, 90.0],
      population: 144104080,
      region: "Europe"
    },
    {
      name: { common: "Bielorrússia" },
      flags: { svg: "https://flagcdn.com/by.svg" },
      latlng: [53.7098, 27.9534],
      population: 9398860,
      region: "Europe"
    },
    {
      name: { common: "Cazaquistão" },
      flags: { svg: "https://flagcdn.com/kz.svg" },
      latlng: [48.0196, 66.9237],
      population: 18754440,
      region: "Asia"
    }
  ],
  japanese: [
    {
      name: { common: "Japão" },
      flags: { svg: "https://flagcdn.com/jp.svg" },
      latlng: [36.2048, 138.2529],
      population: 125836021,
      region: "Asia"
    }
  ],
  chinese: [
    {
      name: { common: "China" },
      flags: { svg: "https://flagcdn.com/cn.svg" },
      latlng: [35.8617, 104.1954],
      population: 1402112000,
      region: "Asia"
    },
    {
      name: { common: "Taiwan" },
      flags: { svg: "https://flagcdn.com/tw.svg" },
      latlng: [23.6978, 120.9605],
      population: 23561258,
      region: "Asia"
    },
    {
      name: { common: "Hong Kong" },
      flags: { svg: "https://flagcdn.com/hk.svg" },
      latlng: [22.3193, 114.1694],
      population: 7481800,
      region: "Asia"
    }
  ],
  korean: [
    {
      name: { common: "Coreia do Sul" },
      flags: { svg: "https://flagcdn.com/kr.svg" },
      latlng: [35.9078, 127.7669],
      population: 51780579,
      region: "Asia"
    },
    {
      name: { common: "Coreia do Norte" },
      flags: { svg: "https://flagcdn.com/kp.svg" },
      latlng: [40.3399, 127.5101],
      population: 25778816,
      region: "Asia"
    }
  ],
  dutch: [
    {
      name: { common: "Países Baixos (Holanda)" },
      flags: { svg: "https://flagcdn.com/nl.svg" },
      latlng: [52.1326, 5.2913],
      population: 17441139,
      region: "Europe"
    },
    {
      name: { common: "Bélgica" },
      flags: { svg: "https://flagcdn.com/be.svg" },
      latlng: [50.5039, 4.4699],
      population: 11555997,
      region: "Europe"
    },
    {
      name: { common: "Suriname" },
      flags: { svg: "https://flagcdn.com/sr.svg" },
      latlng: [3.9193, -56.0278],
      population: 586634,
      region: "Americas"
    }
  ],
  swedish: [
    {
      name: { common: "Suécia" },
      flags: { svg: "https://flagcdn.com/sv.svg" },
      latlng: [60.1282, 18.6435],
      population: 10353442,
      region: "Europe"
    }
  ],
  polish: [
    {
      name: { common: "Polônia" },
      flags: { svg: "https://flagcdn.com/pl.svg" },
      latlng: [51.9194, 19.1451],
      population: 37950802,
      region: "Europe"
    }
  ],
  turkish: [
    {
      name: { common: "Turquia" },
      flags: { svg: "https://flagcdn.com/tr.svg" },
      latlng: [38.9637, 35.2433],
      population: 84339067,
      region: "Asia"
    }
  ],
  arabic: [
    {
      name: { common: "Egito" },
      flags: { svg: "https://flagcdn.com/eg.svg" },
      latlng: [26.8206, 30.8025],
      population: 102334404,
      region: "Africa"
    },
    {
      name: { common: "Arábia Saudita" },
      flags: { svg: "https://flagcdn.com/sa.svg" },
      latlng: [23.8859, 45.0792],
      population: 34813871,
      region: "Asia"
    },
    {
      name: { common: "Argélia" },
      flags: { svg: "https://flagcdn.com/dz.svg" },
      latlng: [28.0339, 1.6596],
      population: 43851044,
      region: "Africa"
    },
    {
      name: { common: "Iraque" },
      flags: { svg: "https://flagcdn.com/iq.svg" },
      latlng: [33.2232, 43.6793],
      population: 40222503,
      region: "Asia"
    },
    {
      name: { common: "Marrocos" },
      flags: { svg: "https://flagcdn.com/ma.svg" },
      latlng: [31.7917, -7.0926],
      population: 36910558,
      region: "Africa"
    }
  ],
  latin: [
    {
      name: { common: "Vaticano" },
      flags: { svg: "https://flagcdn.com/va.svg" },
      latlng: [41.9029, 12.4534],
      population: 825,
      region: "Europe"
    }
  ]
};

export default countriesDb;
