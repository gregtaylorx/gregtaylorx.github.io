// Alert-recipient confirmation (security review 2026-12-16, item 3).
// Mail scanners open links on their own, so opening the link confirms
// nothing: the recipient has to press the button, which POSTs the token.
(function () {
  var T = {"en": {"h": "Confirm VisaStay alerts for this address", "b": "Confirm and receive these alerts"}, "es": {"h": "Confirma los avisos de VisaStay para esta dirección", "b": "Confirmar y recibir estos avisos"}, "pt": {"h": "Confirme os alertas do VisaStay para este endereço", "b": "Confirmar e receber estes alertas"}, "fr": {"h": "Confirmez les alertes VisaStay pour cette adresse", "b": "Confirmer et recevoir ces alertes"}, "de": {"h": "Bestätige VisaStay-Hinweise für diese Adresse", "b": "Bestätigen und Hinweise erhalten"}, "zh": {"h": "确认此邮箱接收 VisaStay 提醒", "b": "确认并接收这些提醒"}, "ja": {"h": "このアドレスで VisaStay の通知を受け取る確認", "b": "確認して通知を受け取る"}, "ko": {"h": "이 주소로 VisaStay 알림 받기 확인", "b": "확인하고 알림 받기"}};
  var p = new URLSearchParams(location.search);
  var t = p.get("t") || "";
  var l = T[p.get("l")] ? p.get("l") : "en";
  document.documentElement.lang = l;
  var h = document.getElementById("h");
  var go = document.getElementById("go");
  var msg = document.getElementById("msg");
  h.textContent = T[l].h;
  go.textContent = T[l].b;
  function show(text) {
    go.hidden = true;
    msg.textContent = text;
    msg.hidden = false;
  }
  go.addEventListener("click", function () {
    go.disabled = true;
    fetch("https://aubnhaktbxapnhtwmcyj.supabase.co/functions/v1/verify-alert-email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ confirm: t, l: l })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) { show(d.message || "Error"); })
      .catch(function () { go.disabled = false; });
  });
})();
