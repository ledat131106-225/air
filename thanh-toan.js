(function () {
  "use strict";

  var PACKS = {
    "1": { name: "AirSense Pro", unit: 1290000 },
    "2": { name: "Combo 2 máy AirSense Pro", unit: 2390000 }
  };
  var FREE_SHIP_FROM = 1000000;
  var SHIP_FEE = 30000;
  var COUPONS = { AIR10: 0.10 };

  var state = { pack: "1", qty: 1, coupon: null };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function money(n) { return n.toLocaleString("vi-VN") + "đ"; }

  function totals() {
    var sub = PACKS[state.pack].unit * state.qty;
    var disc = state.coupon ? Math.round(sub * COUPONS[state.coupon]) : 0;
    var after = sub - disc;
    var ship = after >= FREE_SHIP_FROM ? 0 : SHIP_FEE;
    return { sub: sub, disc: disc, ship: ship, total: after + ship };
  }

  /* ---------- order summary ---------- */
  var orderCode = newCode();
  function newCode() {
    return "AIR-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  }

  function render() {
    var t = totals();
    $("#qVal").textContent = state.qty;
    $("#itemName").textContent = PACKS[state.pack].name + " × " + state.qty;
    $("#itemPrice").textContent = money(t.sub);
    $("#sSub").textContent = money(t.sub);
    $("#sDisc").textContent = t.disc ? "−" + money(t.disc) : "0đ";
    $("#sShip").textContent = t.ship ? money(t.ship) : "Miễn phí";
    $("#sTotal").textContent = money(t.total);
    $("#payAmt").textContent = money(t.total);
    $("#bankAmt").textContent = money(t.total);
    $("#bankMemo").textContent = orderCode;
    drawQR(orderCode + "|" + t.total);
  }

  /* ---------- pack / qty ---------- */
  $$('input[name="pack"]').forEach(function (r) {
    r.addEventListener("change", function () { state.pack = r.value; render(); });
  });
  $("#qMinus").addEventListener("click", function () { if (state.qty > 1) { state.qty--; render(); } });
  $("#qPlus").addEventListener("click", function () { if (state.qty < 10) { state.qty++; render(); } });

  /* ---------- coupon ---------- */
  function applyCoupon() {
    var code = $("#couponIn").value.trim().toUpperCase();
    var msg = $("#couponMsg");
    if (!code) { state.coupon = null; msg.textContent = ""; msg.className = "coupon-msg"; render(); return; }
    if (COUPONS[code]) {
      state.coupon = code;
      msg.textContent = "Đã áp dụng mã " + code + ": giảm " + (COUPONS[code] * 100) + "%.";
      msg.className = "coupon-msg ok";
    } else {
      state.coupon = null;
      msg.textContent = "Mã không hợp lệ hoặc đã hết hạn.";
      msg.className = "coupon-msg no";
    }
    render();
  }
  $("#couponBtn").addEventListener("click", applyCoupon);
  $("#couponIn").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); applyCoupon(); } });

  /* ---------- gallery ---------- */
  $$(".thumbs button").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".thumbs button").forEach(function (x) { x.classList.remove("on"); });
      b.classList.add("on");
      var img = $("#mainImg");
      img.src = b.dataset.src;
      img.alt = b.dataset.alt;
    });
  });

  /* ---------- payment method panels ---------- */
  function method() { return $('input[name="method"]:checked').value; }
  function showPanel() {
    ["cod", "bank", "wallet", "card"].forEach(function (m) {
      $("#p-" + m).hidden = (m !== method());
    });
  }
  $$('input[name="method"]').forEach(function (r) { r.addEventListener("change", showPanel); });

  /* ---------- mock QR (minh hoạ, không phải QR thật) ---------- */
  function drawQR(seed) {
    var N = 29, svg = $("#qr"), h = 2166136261, i;
    for (i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    function rnd() { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; }
    function finder(x, y) {
      return '<rect x="' + x + '" y="' + y + '" width="7" height="7" fill="#14265c"/>' +
             '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" fill="#fff"/>' +
             '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" fill="#14265c"/>';
    }
    function inFinder(x, y) {
      return (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
    }
    var out = '<rect width="29" height="29" fill="#fff"/>', x, y;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      if (!inFinder(x, y) && rnd() > 0.52) out += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="#14265c"/>';
    }
    out += finder(0, 0) + finder(N - 7, 0) + finder(0, N - 7);
    out += '<rect x="11" y="11" width="7" height="7" fill="#fff"/><path d="M14.5 12.2c-1.6 1.2-1.8 3.2-.6 4.6 1.5-.5 2.5-2.2 .6-4.6z" fill="#3fae49"/>';
    svg.innerHTML = out;
  }

  /* ---------- validation ---------- */
  function setBad(input, bad) {
    var f = input.closest(".field");
    if (f) f.classList.toggle("bad", bad);
    return !bad;
  }
  function validate() {
    var f = $("#payForm"), ok = true, first = null;
    function chk(input, cond) {
      var good = setBad(input, !cond);
      if (!good) { ok = false; if (!first) first = input; }
    }
    chk(f.name, f.name.value.trim().length >= 2);
    chk(f.phone, /^0\d{9}$/.test(f.phone.value.replace(/[\s.\-]/g, "")));
    chk(f.addr, f.addr.value.trim().length >= 8);
    if (method() === "card") {
      chk(f.cardno, f.cardno.value.replace(/\s/g, "").length === 16);
      chk(f.exp, /^(0[1-9]|1[0-2])\/\d{2}$/.test(f.exp.value));
      chk(f.cvv, /^\d{3}$/.test(f.cvv.value));
    }
    if (first) first.focus();
    return ok;
  }
  // card input formatting
  $("#payForm").cardno.addEventListener("input", function (e) {
    var v = e.target.value.replace(/\D/g, "").slice(0, 16);
    e.target.value = v.replace(/(.{4})/g, "$1 ").trim();
  });
  $("#payForm").exp.addEventListener("input", function (e) {
    var v = e.target.value.replace(/\D/g, "").slice(0, 4);
    e.target.value = v.length > 2 ? v.slice(0, 2) + "/" + v.slice(2) : v;
  });
  $("#payForm").cvv.addEventListener("input", function (e) {
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 3);
  });

  /* ---------- submit + simulated gateway ---------- */
  function methodLabel() {
    var m = method();
    if (m === "cod") return "Thanh toán khi nhận hàng (COD)";
    if (m === "bank") return "Chuyển khoản / QR ngân hàng";
    if (m === "wallet") return "Ví " + $('input[name="wallet"]:checked').value;
    return "Thẻ qua cổng thanh toán";
  }

  $("#payForm").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;
    startProcessing();
  });

  function startProcessing() {
    var f = $("#payForm"), t = totals();
    $("#payBtn").disabled = true;
    $("#overlay").hidden = false;
    $("#processing").hidden = false;
    $("#success").hidden = true;

    var items = $$("#procList li");
    items.forEach(function (li) { li.className = ""; });
    var isCOD = method() === "cod";
    var i = 0;
    function step() {
      if (i > 0) items[i - 1].className = "fin";
      if (i >= items.length) { return finish(); }
      items[i].className = "run";
      i++;
      setTimeout(step, isCOD ? 450 : 900);
    }
    step();

    function finish() {
      var now = new Date();
      var txn = (isCOD ? "COD-" : "TXN-") + now.getFullYear() +
        String(now.getMonth() + 1).padStart(2, "0") + String(now.getDate()).padStart(2, "0") +
        "-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      $("#processing").hidden = true;
      $("#success").hidden = false;
      $("#okMsg").textContent = isCOD
        ? "Đơn hàng đã được ghi nhận. Bạn sẽ thanh toán khi nhận hàng."
        : "Thanh toán thành công. Cổng thanh toán đã xác nhận giao dịch của bạn.";
      $("#rCode").textContent = orderCode;
      $("#rTxn").textContent = txn;
      $("#rMethod").textContent = methodLabel();
      $("#rItem").textContent = PACKS[state.pack].name + " × " + state.qty;
      $("#rName").textContent = f.name.value.trim();
      $("#rTotal").textContent = money(t.total);
      $("#rTime").textContent = now.toLocaleString("vi-VN");
      $("#stepPay").className = "done";
      $("#stepDone").className = "active";
    }
  }

  $("#newOrder").addEventListener("click", function () {
    $("#overlay").hidden = true;
    $("#payBtn").disabled = false;
    $("#payForm").reset();
    $$(".field.bad").forEach(function (x) { x.classList.remove("bad"); });
    state = { pack: "1", qty: 1, coupon: null };
    $("#couponMsg").textContent = "";
    $("#couponMsg").className = "coupon-msg";
    $("#stepPay").className = "active";
    $("#stepDone").className = "";
    orderCode = newCode();
    showPanel();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  showPanel();
  render();
})();
