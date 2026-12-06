const state = $state({ views: {} });
let requested = false;

function request() {
  if (requested || typeof window === "undefined") return;
  requested = true;
  fetch("/views.json")
    .then((response) => (response.ok ? response.json() : Promise.reject()))
    .then((data) => {
      state.views = data.views ?? {};
    })
    .catch(() => {});
}

export function viewsOf(href) {
  request();
  return state.views[href];
}

export const formatCount = (n) => n.toLocaleString("en-US");
