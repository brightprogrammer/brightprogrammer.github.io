document.addEventListener("DOMContentLoaded", function () {
  if (typeof AsciinemaPlayer === "undefined") return;
  document.querySelectorAll(".asciinema[data-src]").forEach(function (el) {
    AsciinemaPlayer.create(el.dataset.src, el, {
      fit: "width",
      rows: parseInt(el.dataset.rows, 10) || 30,
      poster: "npt:0:1",
    });
  });
});
