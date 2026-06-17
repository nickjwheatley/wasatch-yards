/* =========================================================================
   Wasatch Yards — billing / mock checkout
   No real payment is processed. Card data is never stored or transmitted.
   ========================================================================= */
(function () {
  "use strict";

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var FEE_RATE = 0.029, FEE_FLAT = 0.30; // illustrative processing fee
  var TAX_RATE = 0.0725;                 // illustrative UT-ish sales tax

  /* ---------- State ---------- */
  var state = { amount: 65, label: "Weekly Lawn Care — monthly", custom: false };

  /* ---------- Elements ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".plan-tab"));
  var customField = document.getElementById("customAmountField");
  var customInput = document.getElementById("customAmount");

  var sumLabel = document.getElementById("sumLabel");
  var sumBase = document.getElementById("sumBase");
  var sumFee = document.getElementById("sumFee");
  var sumTax = document.getElementById("sumTax");
  var sumTotal = document.getElementById("sumTotal");
  var payBtnAmount = document.getElementById("payBtnAmount");

  function money(n) {
    return "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function recalc() {
    var base = Number(state.amount) || 0;
    var fee = base > 0 ? base * FEE_RATE + FEE_FLAT : 0;
    var tax = base * TAX_RATE;
    var total = base + fee + tax;

    sumLabel.textContent = state.label;
    sumBase.textContent = money(base);
    sumFee.textContent = money(fee);
    sumTax.textContent = money(tax);
    sumTotal.textContent = money(total);
    payBtnAmount.textContent = money(total);
  }

  /* ---------- Plan tabs ---------- */
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.classList.remove("active"); });
      tab.classList.add("active");
      state.label = tab.getAttribute("data-label");
      state.custom = tab.getAttribute("data-custom") === "1";

      if (state.custom) {
        customField.style.display = "";
        state.amount = Number(customInput.value) || 0;
        customInput.focus();
      } else {
        customField.style.display = "none";
        state.amount = Number(tab.getAttribute("data-amount")) || 0;
      }
      recalc();
    });
  });

  customInput.addEventListener("input", function () {
    state.amount = Number(customInput.value) || 0;
    recalc();
  });

  /* ---------- Card visual live preview ---------- */
  var ccName = document.getElementById("ccName");
  var ccNum = document.getElementById("ccNum");
  var ccExp = document.getElementById("ccExp");
  var ccCvc = document.getElementById("ccCvc");
  var cvName = document.getElementById("cvName");
  var cvNum = document.getElementById("cvNum");
  var cvExp = document.getElementById("cvExp");

  ccName.addEventListener("input", function () {
    cvName.textContent = ccName.value.trim() ? ccName.value.toUpperCase() : "YOUR NAME";
  });

  // Format card number into groups of 4
  ccNum.addEventListener("input", function () {
    var digits = ccNum.value.replace(/\D/g, "").slice(0, 16);
    ccNum.value = digits.replace(/(.{4})/g, "$1 ").trim();
    var padded = digits.padEnd(16, "•").replace(/(.{4})/g, "$1 ").trim();
    cvNum.textContent = padded;
  });

  // Format expiry MM / YY
  ccExp.addEventListener("input", function () {
    var d = ccExp.value.replace(/\D/g, "").slice(0, 4);
    if (d.length >= 3) ccExp.value = d.slice(0, 2) + " / " + d.slice(2);
    else ccExp.value = d;
    cvExp.textContent = ccExp.value || "MM / YY";
  });

  ccCvc.addEventListener("input", function () {
    ccCvc.value = ccCvc.value.replace(/\D/g, "").slice(0, 4);
  });
  document.getElementById("ccZip").addEventListener("input", function () {
    this.value = this.value.replace(/[^\d-]/g, "");
  });

  /* ---------- Luhn check (light validation, demo only) ---------- */
  function luhnValid(num) {
    var s = num.replace(/\D/g, "");
    if (s.length < 13) return false;
    var sum = 0, alt = false;
    for (var i = s.length - 1; i >= 0; i--) {
      var d = parseInt(s.charAt(i), 10);
      if (alt) { d *= 2; if (d > 9) d -= 9; }
      sum += d; alt = !alt;
    }
    return sum % 10 === 0;
  }

  /* ---------- Submit ---------- */
  var form = document.getElementById("payForm");
  var success = document.getElementById("paySuccess");
  var payBtn = document.getElementById("payBtn");

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    if (state.amount <= 0) {
      alert("Please enter an amount greater than $0.");
      if (state.custom) customInput.focus();
      return;
    }
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (!luhnValid(ccNum.value)) {
      ccNum.setCustomValidity("Please enter a valid card number.");
      ccNum.reportValidity();
      ccNum.addEventListener("input", function clear() { ccNum.setCustomValidity(""); ccNum.removeEventListener("input", clear); });
      return;
    }

    // Simulate processing — NO data leaves the browser.
    var original = payBtn.innerHTML;
    payBtn.disabled = true;
    payBtn.innerHTML = "Processing…";

    setTimeout(function () {
      // Build a fake reference number from the timestamp.
      var ref = "WY-" + String(Date.now()).slice(-6);
      document.getElementById("payRef").textContent = "Ref: " + ref;

      // Record a (sanitized) receipt locally — last4 only, never the full PAN.
      try {
        var receipts = JSON.parse(localStorage.getItem("wy_payments_v1") || "[]");
        receipts.push({
          ref: ref,
          label: state.label,
          amount: sumTotal.textContent,
          last4: ccNum.value.replace(/\D/g, "").slice(-4),
          invoice: (document.getElementById("invoiceNo").value || "").trim(),
          date: new Date().toISOString()
        });
        localStorage.setItem("wy_payments_v1", JSON.stringify(receipts));
      } catch (err) { /* ignore */ }

      document.getElementById("payBody").style.display = "none";
      document.getElementById("summaryCard").style.display = "none";
      success.classList.add("show");
      success.scrollIntoView({ behavior: "smooth", block: "center" });

      payBtn.disabled = false;
      payBtn.innerHTML = original;
    }, 1100);
  });

  document.getElementById("payAgain").addEventListener("click", function () {
    window.location.reload();
  });

  recalc();
})();
