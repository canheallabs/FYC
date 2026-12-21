(function () {
  "use strict";

  var config = window.FYC_CONFIG || {};
  var ownerEmail = "forrestyogachicago@gmail.com";

  /* Header state */
  var header = document.querySelector("[data-header]");
  if (header) {
    var solidHeader = header.classList.contains("site-header--solid");
    var updateHeader = function () {
      if (solidHeader) return;
      header.classList.toggle("is-scrolled", window.scrollY > 36);
    };
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  /* Footer year */
  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });

  /* Schedule */
  var scheduleList = document.getElementById("schedule-list");
  if (scheduleList) {
    var demoNote = document.getElementById("schedule-demo");
    var isDemo = Boolean(config.demo && !config.scheduleCsvUrl);
    var scheduleUrl = config.scheduleCsvUrl || (isDemo ? "data/schedule-sample.csv" : "");

    if (!scheduleUrl) {
      renderScheduleEmpty("The schedule is being updated. Please check back soon.");
      scheduleList.setAttribute("aria-busy", "false");
    } else {
      fetch(scheduleUrl, { cache: "no-store" })
        .then(function (response) {
          if (!response.ok) throw new Error("Schedule request failed");
          return response.text();
        })
        .then(function (text) {
          var rows = csvToObjects(text);
          renderSchedule(rows, isDemo);
          scheduleList.setAttribute("aria-busy", "false");
        })
        .catch(function () {
          renderScheduleEmpty("The schedule is being updated. Please check back soon.");
          scheduleList.setAttribute("aria-busy", "false");
        });
    }
  }

  function csvToObjects(text) {
    var rows = parseCsv(text);
    if (!rows.length) return [];
    var headers = rows[0].map(function (header) {
      return header.replace(/^\uFEFF/, "").trim().toLowerCase();
    });
    return rows.slice(1).map(function (row) {
      var item = {};
      headers.forEach(function (header, index) {
        item[header] = (row[index] || "").trim();
      });
      return item;
    });
  }

  function firstValue(row, keys) {
    for (var i = 0; i < keys.length; i += 1) {
      var target = normalizeKey(keys[i]);
      for (var name in row) {
        if (!Object.prototype.hasOwnProperty.call(row, name)) continue;
        if (normalizeKey(name) !== target) continue;
        var value = String(row[name] == null ? "" : row[name]).trim();
        if (value) return value;
      }
    }
    return "";
  }

  function normalizeKey(value) {
    return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function parseCsv(text) {
    var rows = [];
    var row = [];
    var cell = "";
    var inQuotes = false;

    for (var i = 0; i < text.length; i += 1) {
      var character = text[i];

      if (inQuotes) {
        if (character === '"') {
          if (text[i + 1] === '"') {
            cell += '"';
            i += 1;
          } else {
            inQuotes = false;
          }
        } else {
          cell += character;
        }
      } else if (character === '"') {
        inQuotes = true;
      } else if (character === ",") {
        row.push(cell);
        cell = "";
      } else if (character === "\n") {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
      } else if (character !== "\r") {
        cell += character;
      }
    }

    if (cell.length || row.length) {
      row.push(cell);
      rows.push(row);
    }

    return rows.filter(function (entries) {
      return entries.some(function (entry) {
        return entry.trim() !== "";
      });
    });
  }

  function renderSchedule(rows, showDemoLabel) {
    var upcoming = rows
      .filter(function (row) {
        return row.date && parseDate(row.date);
      })
      .filter(function (row) {
        return parseDate(row.date) >= startOfToday();
      })
      .sort(function (a, b) {
        return parseDate(a.date) - parseDate(b.date);
      });

    if (!upcoming.length) {
      renderScheduleEmpty("No classes are posted yet. Join the updates list below for the next dates.");
      if (demoNote) demoNote.hidden = true;
      return;
    }

    scheduleList.innerHTML = "";

    upcoming.forEach(function (row) {
      var status = (row.status || "").toLowerCase();
      var listItem = document.createElement("li");
      listItem.className = "class-item";

      var when = document.createElement("div");
      when.className = "class-item__when";

      var date = document.createElement("span");
      date.className = "class-item__date";
      date.textContent = formatDate(row.date);
      when.appendChild(date);

      var time = document.createElement("span");
      time.className = "class-item__time";
      if (status === "off") {
        time.classList.add("class-item__off");
        time.textContent = "Off";
      } else {
        time.textContent = row.time || "";
      }
      when.appendChild(time);

      listItem.appendChild(when);

      var joinAllowed = /^(yes|true|1|y)$/i.test(row.join || "") && status !== "off";
      var classId = firstValue(row, ["id", "class id", "class_id", "classid", "class code", "classcode"]);
      if (joinAllowed) {
        var joinButton = document.createElement("button");
        joinButton.type = "button";
        joinButton.className = "class-join";
        joinButton.textContent = "Join online";
        joinButton.dataset.classId = classId;
        joinButton.dataset.classLabel = formatDate(row.date) + (row.time ? " · " + row.time : "");
        listItem.appendChild(joinButton);
      }

      scheduleList.appendChild(listItem);
    });

    if (demoNote) demoNote.hidden = !showDemoLabel;
    scrollToClassesSection();
  }

  function renderScheduleEmpty(message) {
    scheduleList.innerHTML = "";
    var item = document.createElement("li");
    item.className = "schedule__empty";
    item.textContent = message;
    scheduleList.appendChild(item);
    scrollToClassesSection();
  }

      function scrollToClassesSection() {
    if (window.location.hash !== "#this-week") return;

    var target = document.getElementById("this-week");
    if (!target) return;

    window.requestAnimationFrame(function () {
      var offset =
        parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
      var targetTop =
        target.getBoundingClientRect().top + window.pageYOffset - offset;

      window.scrollTo({ top: targetTop, behavior: "smooth" });
    });
  }

  function parseDate(value) {
    var text = String(value || "").trim();
    var match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
    if (match) {
      return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0);
    }

    match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
    if (match) {
      return new Date(Number(match[3]), Number(match[1]) - 1, Number(match[2]), 12, 0, 0);
    }

    match = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(text);
    if (match) {
      return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0);
    }

    return null;
  }

  function startOfToday() {
    var date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }

  function formatDate(value) {
    var date = parseDate(value);
    if (!date) return value || "";
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric"
    }).format(date);
  }

  /* Join dialog */
  var joinDialog = document.getElementById("join-dialog");
  var joinForm = document.getElementById("join-form");
  var joinEmail = document.getElementById("join-email");
  var joinClass = document.getElementById("join-class");
  var joinStatus = document.getElementById("join-status");
  var activeClass = null;

  if (scheduleList && joinDialog) {
    scheduleList.addEventListener("click", function (event) {
      var button = event.target.closest(".class-join");
      if (!button) return;

      activeClass = {
        id: button.dataset.classId || "",
        label: button.dataset.classLabel || ""
      };

      if (joinClass) joinClass.textContent = activeClass.label;
      if (joinStatus) joinStatus.textContent = "";
      if (joinForm) joinForm.reset();

      if (joinDialog.showModal) {
        joinDialog.showModal();
      } else {
        joinDialog.setAttribute("open", "");
      }

      if (joinEmail) joinEmail.focus();
    });
  }

  if (joinDialog) {
    var closeButton = joinDialog.querySelector("[data-dialog-close]");
    if (closeButton) {
      closeButton.addEventListener("click", function () {
        joinDialog.close();
      });
    }

    joinDialog.addEventListener("click", function (event) {
      if (event.target === joinDialog) joinDialog.close();
    });

    joinDialog.addEventListener("close", function () {
      activeClass = null;
      if (joinStatus) joinStatus.textContent = "";
    });
  }

  if (joinForm) {
    joinForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var email = (joinEmail && joinEmail.value || "").trim();
      if (!isEmail(email)) {
        if (joinStatus) joinStatus.textContent = "Please enter a valid email address.";
        if (joinEmail) joinEmail.focus();
        return;
      }

      if (!activeClass) {
        if (joinStatus) joinStatus.textContent = "Choose a class first.";
        return;
      }

      if (!activeClass.id) {
        if (joinStatus) {
          joinStatus.textContent = "This class has no class ID in the schedule yet. Please use the contact button below.";
        }
        return;
      }

      var submitButton = joinForm.querySelector('button[type="submit"]');
      setBusy(submitButton, true);

      if (config.appsScriptUrl) {
        postToAppsScript({
          action: "join",
          email: email,
          classId: activeClass.id,
          classLabel: activeClass.label
        })
          .then(function () {
            if (joinStatus) joinStatus.textContent = "Request sent. Check your inbox for the ProtonMeet link.";
            joinForm.reset();
          })
          .catch(function () {
            if (joinStatus) joinStatus.textContent = "The request could not be sent. Please try again or use the contact button below.";
          })
          .finally(function () {
            setBusy(submitButton, false);
          });
      } else {
        var subject = "ProtonMeet link request — " + activeClass.label;
        var body = "Please send the ProtonMeet link for " + activeClass.label + " to " + email + ".";
        window.location.href = "mailto:" + ownerEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        if (joinStatus) joinStatus.textContent = "Your email app should open with a request. Send it and we’ll reply with the link.";
        setBusy(submitButton, false);
      }
    });
  }

  /* Updates form */
  var updatesForm = document.getElementById("updates-form");
  if (updatesForm) {
    updatesForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var emailInput = document.getElementById("updates-email");
      var status = document.getElementById("updates-status");
      var email = (emailInput && emailInput.value || "").trim();

      if (!isEmail(email)) {
        if (status) status.textContent = "Please enter a valid email address.";
        if (emailInput) emailInput.focus();
        return;
      }

      var submitButton = updatesForm.querySelector('button[type="submit"]');
      setBusy(submitButton, true);

      if (config.appsScriptUrl) {
        postToAppsScript({
          action: "subscribe",
          email: email,
          source: "website"
        })
          .then(function () {
            if (status) status.textContent = "You’re on the list. Updates will arrive by email.";
            updatesForm.reset();
          })
          .catch(function () {
            if (status) status.textContent = "The request could not be sent. Please try again or use the contact button below.";
          })
          .finally(function () {
            setBusy(submitButton, false);
          });
      } else {
        var subject = "Updates request";
        var body = "Please add " + email + " to updates for classes, workshops, and other offerings.\n\nI would like info on classes, workshops, and other offerings.";
        window.location.href = "mailto:" + ownerEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        if (status) status.textContent = "Your email app should open with a request. Send it to join the list.";
        setBusy(submitButton, false);
      }
    });
  }

  function postToAppsScript(params) {
    return fetch(config.appsScriptUrl, {
      method: "POST",
      mode: "no-cors",
      body: new URLSearchParams(params)
    });
  }

  function setBusy(button, busy) {
    if (!button) return;
    button.disabled = busy;
    if (busy) {
      button.dataset.label = button.textContent;
      button.textContent = "Sending…";
    } else if (button.dataset.label) {
      button.textContent = button.dataset.label;
    }
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }
})();
