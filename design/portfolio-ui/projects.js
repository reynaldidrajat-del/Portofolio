const selection = new URLSearchParams(location.search).get("screen") || location.hash.slice(1);
const screens = [...document.querySelectorAll("[data-screen]")];
const selectedScreen = screens.find((screen) => screen.dataset.screen === selection);

if (selectedScreen) {
  document.body.classList.add("single");
  for (const screen of screens) screen.hidden = screen !== selectedScreen;
}
