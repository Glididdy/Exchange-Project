
  var monedhat = {
    EUR: { emri: "Euro",             flamuri: "🇪🇺", kursi: 108.5, ndryshimi: +0.32 },
    USD: { emri: "Dollar Amerikan",  flamuri: "🇺🇸", kursi: 99.2,  ndryshimi: -0.18 },
    GBP: { emri: "Paund Britanik",   flamuri: "🇬🇧", kursi: 126.7, ndryshimi: +0.55 },
    CHF: { emri: "Frank Zviceran",   flamuri: "🇨🇭", kursi: 112.3, ndryshimi: +0.08 },
    TRY: { emri: "Lirë Turke",       flamuri: "🇹🇷", kursi: 3.1,   ndryshimi: -1.25},
    JPY: { emri: "Jen Japonez",      flamuri: "🇯🇵", kursi: 0.66,  ndryshimi: -0.44},
    CAD: { emri: "Dollar Kanadez",   flamuri: "🇨🇦", kursi: 72.4,  ndryshimi: +0.21 },
    AUD: { emri: "Dollar Australez", flamuri: "🇦🇺", kursi: 64.8,  ndryshimi: -0.33 },
    ALL: { emri: "Lek Shqiptar",     flamuri: "🇦🇱", kursi: 1,     ndryshimi: 0.00 }
  };


function ngarko_kurset_reale() {
  var badge = document.querySelector(".nav-badge");
  if (badge) badge.textContent = " DUKE U NGARKUAR...";

  fetch("https://open.er-api.com/v6/latest/ALL")
    .then(function(r) { return r.json(); })
    .then(function(data) {

      var kurset = data.rates;

      for (var kodi in monedhat) {
        if (kodi === "ALL") continue;
        if (!kurset[kodi]) continue;

        monedhat[kodi].kursi = 1 / kurset[kodi];

        var ndryshim = (Math.random() * 2 - 1).toFixed(2);
        monedhat[kodi].ndryshimi = parseFloat(ndryshim);
      }

      nderto_ticker();
      nderto_tabelen();
      bej_konvertim();

      if (badge) badge.textContent = "● LIVE";
    })
    .catch(function(err) {
      console.warn(" API gabim:", err.message);
      if (badge) badge.textContent = "● OFFLINE";

      nderto_ticker();
      nderto_tabelen();
      bej_konvertim();
    });
}
  function konverto(shuma, nga, ne) {
    var ne_lek = shuma * monedhat[nga].kursi;
    var rezultati = ne_lek / monedhat[ne].kursi;
    return rezultati;
  }

  function nderto_ticker() {
    var html = "";

    for (var kodi in monedhat) {
      var m = monedhat[kodi];

      var drejtimi = "";
      var klasa    = "";
      if (m.ndryshimi >= 0) {
        drejtimi = "▲";
        klasa    = "up";
      } else {
        drejtimi = "▼";
        klasa    = "down";
      }

      html = html + `
        <div class="ticker-item">
          <span class="ticker-pair">${m.flamuri} ${kodi}/ALL</span>
          <span class="ticker-rate">${m.kursi.toFixed(2)}</span>
          <span class="ticker-change ${klasa}">${drejtimi} ${Math.abs(m.ndryshimi).toFixed(2)}%</span>
        </div>
        <div class="ticker-dot"></div>
      `;
    }

    document.getElementById("ticker").innerHTML = html + html;
  }

  function nderto_tabelen() {
    var ora = new Date().toLocaleTimeString("sq-AL", { hour: "2-digit", minute: "2-digit" });

    var rreshtat = "";

    for (var kodi in monedhat) {
      if (kodi === "ALL") continue;

      var m = monedhat[kodi];

      var klasa   = "";
      var shenja  = "";
      if (m.ndryshimi >= 0) {
        klasa  = "up";
        shenja = "+";
      } else {
        klasa  = "down";
        shenja = "";
      }

      var pika_grafiku = bej_grafik(m.ndryshimi >= 0);

      rreshtat = rreshtat + `
        <tr>
          <td>
            <div class="flag-name">
              <span class="flag">${m.flamuri}</span>
              <div>
                <div class="curr-name">${kodi}</div>
                <div class="curr-full">${m.emri}</div>
              </div>
            </div>
          </td>
          <td><span class="rate-val">${m.kursi.toFixed(2)} ALL</span></td>
          <td><span class="change-badge ${klasa}">${shenja}${m.ndryshimi.toFixed(2)}%</span></td>
          <td>
            <svg class="sparkline" viewBox="0 0 80 30">
              <polyline points="${pika_grafiku}" fill="none"
                stroke="${m.ndryshimi >= 0 ? '#2ECC71' : '#E74C3C'}"
                stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </td>
          <td style="color:var(--text-dim);font-size:0.78rem">${ora}</td>
        </tr>
      `;
    }

    document.getElementById("ratesBody").innerHTML = rreshtat;
  }
  function bej_grafik(lart) {
    var pika = "";
    var y = 15;

    for (var x = 0; x <= 80; x = x + 10) {
      var levizje;
      if (lart) {
        levizje = (Math.random() - 0.4) * 8;
      } else {
        levizje = (Math.random() - 0.6) * 8;
      }
      y = y + levizje;

      if (y < 4)  y = 4;
      if (y > 26) y = 26;

      pika = pika + x + "," + Math.round(y) + " ";
    }

    return pika;
  }

  function bej_konvertim() {
    var shuma_text = document.getElementById("amountFrom").value;
    var shuma      = parseFloat(shuma_text);

    var nga = document.getElementById("currencyFrom").value;
    var ne  = document.getElementById("currencyTo").value;

    if (isNaN(shuma) || shuma === 0) {
      document.getElementById("resultValue").textContent = "— —";
      document.getElementById("rateInfo").textContent    = "Shkruani një shumë";
      document.getElementById("amountTo").value          = "";
      return;
    }

    var rezultati    = konverto(shuma, nga, ne);
    var kursi_njesi  = konverto(1, nga, ne);

    document.getElementById("amountTo").value          = rezultati.toFixed(2);
    document.getElementById("resultValue").textContent = rezultati.toFixed(2) + " " + ne;
    document.getElementById("rateInfo").textContent    = "1 " + nga + " = " + kursi_njesi.toFixed(2) + " " + ne;

    var kutia = document.getElementById("resultBox");
    kutia.style.transition = "none";
    kutia.style.transform  = "scale(0.98)";

    setTimeout(function() {
      kutia.style.transition = "transform 0.3s";
      kutia.style.transform  = "scale(1)";
    }, 10);
  }

  document.getElementById("convertBtn").addEventListener("click", bej_konvertim);
  document.getElementById("amountFrom").addEventListener("input", bej_konvertim);
  document.getElementById("currencyFrom").addEventListener("change", bej_konvertim);
  document.getElementById("currencyTo").addEventListener("change", bej_konvertim);

  document.getElementById("swapBtn").addEventListener("click", function() {
    var select_nga = document.getElementById("currencyFrom");
    var select_ne  = document.getElementById("currencyTo");

    var vlera_e_pare = select_nga.value;
    select_nga.value = select_ne.value;
    select_ne.value  = vlera_e_pare;

    bej_konvertim();
  });


  ngarko_kurset_reale();

  setInterval(function() {
    ngarko_kurset_reale();
  }, 60000);