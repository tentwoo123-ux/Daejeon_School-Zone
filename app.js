const data = window.APP_DATA;

const state = {
  district: "all",
  sort: "risk",
  selectedId: null,
  layers: {
    accident: true,
    radius: true,
  },
};

const map = L.map("map", { zoomControl: false }).setView([data.center.lat, data.center.lon], 12);
L.control.zoom({ position: "bottomright" }).addTo(map);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap",
}).addTo(map);

const candidateLayer = L.layerGroup().addTo(map);
const accidentLayer = L.layerGroup().addTo(map);
const radiusLayer = L.layerGroup().addTo(map);
const markers = new Map();

const els = {
  zones: document.querySelector("#metric-zones"),
  accidentSites: document.querySelector("#metric-accidents"),
  facilities: document.querySelector("#metric-facilities"),
  districtFilter: document.querySelector("#district-filter"),
  sortMode: document.querySelector("#sort-mode"),
  list: document.querySelector("#ranking-list"),
  listCount: document.querySelector("#list-count"),
  selectedRegion: document.querySelector("#selected-region"),
  selectedName: document.querySelector("#selected-name"),
  selectedScore: document.querySelector("#selected-score"),
  selectedAddress: document.querySelector("#selected-address"),
  detailRoad: document.querySelector("#detail-road"),
  detailCrosswalks: document.querySelector("#detail-crosswalks"),
  detailSignals: document.querySelector("#detail-signals"),
  detailSimilarity: document.querySelector("#detail-similarity"),
  nearCctv: document.querySelector("#near-cctv"),
  nearBumps: document.querySelector("#near-bumps"),
  nearParking: document.querySelector("#near-parking"),
  nearAccident: document.querySelector("#near-accident"),
  kakaoMapLink: document.querySelector("#kakao-map-link"),
  naverMapLink: document.querySelector("#naver-map-link"),
  reasonList: document.querySelector("#reason-list"),
  scoreBreakdown: document.querySelector("#score-breakdown"),
};

function colorForScore(score) {
  if (score >= 75) return "#d9473f";
  if (score >= 65) return "#e8872e";
  if (score >= 55) return "#d1a018";
  if (score >= 45) return "#248b5d";
  return "#2f6fd6";
}

function filteredCandidates() {
  const rows = data.candidates.filter((site) => state.district === "all" || site.region === state.district);
  const key = {
    risk: "riskScore",
    similarity: "similarityScore",
    pressure: "environmentPressure",
  }[state.sort];
  return [...rows].sort((a, b) => (b[key] || 0) - (a[key] || 0) || b.riskScore - a.riskScore);
}

function pointIcon(color, radius = 8) {
  return {
    radius,
    color: "#ffffff",
    weight: 2,
    fillColor: color,
    fillOpacity: 0.92,
  };
}

function renderMetrics() {
  els.zones.textContent = data.candidates.length.toLocaleString();
  els.accidentSites.textContent = data.sourceSummary.accidentSites.toLocaleString();
  const facilities = data.sourceSummary.crosswalks + data.sourceSummary.signals + data.sourceSummary.speedBumps + data.sourceSummary.schools;
  els.facilities.textContent = facilities.toLocaleString();
}

function renderFilters() {
  const districts = Object.keys(data.districtSummary).filter(Boolean).sort((a, b) => a.localeCompare(b, "ko"));
  for (const district of districts) {
    const option = document.createElement("option");
    option.value = district;
    option.textContent = district;
    els.districtFilter.appendChild(option);
  }
}

function renderCandidates() {
  candidateLayer.clearLayers();
  markers.clear();
  for (const site of filteredCandidates()) {
    const marker = L.circleMarker([site.lat, site.lon], pointIcon(colorForScore(site.riskScore), 7 + site.riskScore / 20))
      .bindPopup(
        `<p class="popup-title">${site.name}</p>
         <p class="popup-meta">취약 점수 ${site.riskScore}점 · 패턴 유사도 ${site.similarityScore}점</p>`
      )
      .on("click", () => selectSite(site.id));
    marker.addTo(candidateLayer);
    markers.set(site.id, marker);
  }
}

function renderAccidents() {
  accidentLayer.clearLayers();
  if (!state.layers.accident) return;
  for (const site of data.accidentSites) {
    if (site.sido !== "대전광역시") continue;
    if (state.district !== "all" && !site.region.includes(state.district)) continue;
    L.circleMarker([site.lat, site.lon], pointIcon("#172033", 5))
      .bindPopup(`<p class="popup-title">${site.name}</p><p class="popup-meta">사고 ${site.accidents}건 · 사상자 ${site.casualties}명</p>`)
      .addTo(accidentLayer);
  }
}

function renderRadius(site) {
  radiusLayer.clearLayers();
  if (!site || !state.layers.radius) return;
  L.circle([site.lat, site.lon], {
    radius: data.radiusM || 300,
    color: colorForScore(site.riskScore),
    weight: 1,
    fillColor: colorForScore(site.riskScore),
    fillOpacity: 0.08,
  }).addTo(radiusLayer);
}

function renderRanking() {
  const sites = filteredCandidates();
  els.listCount.textContent = `상위 ${Math.min(20, sites.length)}곳 / 전체 ${sites.length}곳`;
  els.list.innerHTML = "";
  sites.slice(0, 20).forEach((site, index) => {
    const button = document.createElement("button");
    button.className = `rank-item ${site.id === state.selectedId ? "active" : ""}`;
    button.type = "button";
    button.innerHTML = `
      <span class="rank-no" style="background:${colorForScore(site.riskScore)}">${index + 1}</span>
      <span class="rank-copy">
        <strong>${site.name}</strong>
        <span>${site.region || "대전"} · 유사도 ${site.similarityScore} · 환경밀도 ${site.environmentPressure}</span>
      </span>
      <span class="rank-score">${site.riskScore}</span>
    `;
    button.addEventListener("click", () => selectSite(site.id));
    els.list.appendChild(button);
  });
}

function selectSite(id) {
  state.selectedId = id;
  const site = data.candidates.find((item) => item.id === id);
  if (!site) return;

  const f = site.features;
  els.selectedRegion.textContent = `${site.region || "대전"} · ${site.facilityType || "보호구역"}`;
  els.selectedName.textContent = site.name;
  els.selectedAddress.textContent = site.address || "주소 정보 없음";
  els.selectedScore.textContent = site.riskScore;
  document.querySelector(".score-dial").style.borderColor = colorForScore(site.riskScore);
  document.querySelector(".score-dial").style.color = colorForScore(site.riskScore);

  els.detailRoad.textContent = site.roadWidth ? `${site.roadWidth}m` : "-";
  els.detailCrosswalks.textContent = `${f.crosswalks}개`;
  els.detailSignals.textContent = `${f.signals}개`;
  els.detailSimilarity.textContent = `${site.similarityScore}점`;
  els.nearCctv.textContent = `${f.cctv || 0}대`;
  els.nearBumps.textContent = `${f.speedBumps}개`;
  els.nearParking.textContent = `${f.parkingEnforcement || 0}곳`;
  els.nearAccident.textContent = site.nearestAccident ? `${site.nearestAccident.distance}m` : "-";
  els.kakaoMapLink.href = `https://map.kakao.com/link/map/${encodeURIComponent(site.name)},${site.lat},${site.lon}`;
  els.naverMapLink.href = `https://map.naver.com/v5/search/${encodeURIComponent(`${site.name} ${site.address || ""}`)}`;
  els.reasonList.innerHTML = site.reasons.map((reason) => `<li>${reason}</li>`).join("");

  const rows = [
    ["사고다발 패턴 유사도", site.similarityScore, 100, "전국 사고다발 보호구역의 평균 주변 환경과 얼마나 비슷한지 계산했습니다."],
    ["일반 보호구역 대비 환경밀도", site.environmentPressure, 100, "전국 일반 보호구역의 상위 25% 기준과 비교한 주변 시설 밀집도입니다."],
    ["관리시설 보완 신호", site.facilityGap, 20, "CCTV, 주정차 단속구간, 속도저감 시설 데이터의 공백을 반영했습니다."],
    ["학원·상업 POI", Math.min(100, (f.academy_count + f.food_count + f.cafe_count + f.shopping_area_count) * 2), 100, `카카오 POI 기준 학원 ${f.academy_count}곳, 음식점 ${f.food_count}곳, 카페 ${f.cafe_count}곳, 상가 ${f.shopping_area_count}곳입니다.`],
    ["대중교통·교차 요소", Math.min(100, (f.bus_stop_count + f.intersection_count) * 12), 100, `버스정류장 ${f.bus_stop_count}곳, 교차로 검색 결과 ${f.intersection_count}곳입니다.`],
  ];
  els.scoreBreakdown.innerHTML = rows
    .map(([label, score, max, basis]) => {
      const width = Math.max(3, Math.min(100, (score / max) * 100));
      return `
        <div class="score-row">
          <div class="score-row-head"><strong>${label}</strong><span>${score}점</span></div>
          <div class="score-track"><span style="width:${width}%"></span></div>
          <p>${basis}</p>
        </div>
      `;
    })
    .join("");

  renderRadius(site);
  renderRanking();
  markers.get(id)?.openPopup();
  map.flyTo([site.lat, site.lon], 16, { duration: 0.6 });
}

function rerenderMap() {
  renderCandidates();
  renderAccidents();
  renderRanking();
  const current = data.candidates.find((site) => site.id === state.selectedId) || filteredCandidates()[0];
  if (current) selectSite(current.id);
}

document.querySelectorAll(".toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const layer = button.dataset.layer;
    state.layers[layer] = !state.layers[layer];
    button.classList.toggle("active", state.layers[layer]);
    rerenderMap();
  });
});

els.districtFilter.addEventListener("change", (event) => {
  state.district = event.target.value;
  state.selectedId = filteredCandidates()[0]?.id || null;
  rerenderMap();
  const sites = filteredCandidates();
  if (sites.length) {
    const bounds = L.latLngBounds(sites.map((site) => [site.lat, site.lon]));
    map.fitBounds(bounds.pad(0.2));
  }
});

els.sortMode.addEventListener("change", (event) => {
  state.sort = event.target.value;
  rerenderMap();
});

renderMetrics();
renderFilters();
rerenderMap();
