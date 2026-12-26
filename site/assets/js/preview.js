// ADE website: "Ask us to set one up" opens an email.
// The address is not written in any page, and not in one piece here either: this builds the mailto link when a link
// marked data-preview-mail is clicked, and the browser then follows it. Without JavaScript those links keep the
// address they were built with, the GitHub issue form.
(function () {
  "use strict";

  var SUBJECT = "Set up an ADE Computer";
  var BODY = [
    "Hello,",
    "",
    "I would like help setting up an ADE Computer.",
    "",
    "What would you use it for?",
    "Team size:",
    "Platform (macOS or Linux):",
    "",
  ].join("\n");

  function mailto(subject, body) {
    var to = ["preview", ["ardata", "tech"].join(".")].join("@");
    return "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  // One listener for the page: it also covers a click on something inside the link, such as the button's arrow.
  document.addEventListener("click", function (event) {
    var target = event.target;
    var link = target && target.closest ? target.closest("a[data-preview-mail], a[data-privacy-mail]") : null;
    if (!link) return;
    var privacy = link.hasAttribute("data-privacy-mail");
    link.setAttribute("href", privacy ? mailto("Privacy request", "") : mailto(SUBJECT, BODY));
  });
})();
