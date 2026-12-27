(function () {
  'use strict';

  var section = document.getElementById('world-map');
  if (!section) return;

  var mapInstance = null;
  var countryLayer = null;
  var selectedContinent = 'World';
  var selectedCountry = null;
  var status = document.getElementById('worldMapStatus');
  var detail = document.getElementById('worldMapDetail');
  var continentNames = ['World', 'Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania', 'Antarctica'];

  function setStatus(message, isError) {
    status.textContent = message;
    status.classList.toggle('map-error', !!isError);
  }

  function featureStyle(feature) {
    var continent = feature.properties.CONTINENT || '';
    var isSelected = selectedContinent === 'World' || continent === selectedContinent;
    var isCountry = selectedCountry && feature.properties.ADMIN === selectedCountry;
    return {
      color: isCountry ? '#123b3d' : (isSelected ? '#ffffff' : '#d5dfdc'),
      weight: isCountry ? 2.4 : 0.8,
      opacity: 1,
      fillColor: isCountry ? '#d69a4c' : (isSelected ? '#4caa95' : '#e8eeeb'),
      fillOpacity: isCountry ? 0.95 : (isSelected ? 0.82 : 0.48)
    };
  }

  function updateDetail(feature) {
    var p = feature.properties || {};
    selectedCountry = p.ADMIN || p.NAME || 'Selected country';
    detail.innerHTML = '<strong>' + escapeHtml(selectedCountry) + '</strong><span>' +
      escapeHtml(p.CONTINENT || 'Continent unavailable') +
      '</span><small>Country selected. Disease indicators will be connected in a later stage.</small>';
    if (countryLayer) countryLayer.setStyle(featureStyle);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  function focusContinent(name) {
    selectedContinent = name;
    selectedCountry = null;
    detail.innerHTML = '<strong>' + escapeHtml(name === 'World' ? 'World view' : name) +
      '</strong><span>' + (name === 'World' ? 'All continents' : 'Selected continent') +
      '</span><small>Select a country to inspect its name and geographical region.</small>';

    document.querySelectorAll('[data-continent]').forEach(function (button) {
      var active = button.getAttribute('data-continent') === name;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (!countryLayer || !mapInstance) return;
    countryLayer.setStyle(featureStyle);

    if (name === 'World') {
      mapInstance.flyTo([18, 0], 2, {duration: 0.7});
      return;
    }

    var bounds = null;
    countryLayer.eachLayer(function (layer) {
      if (layer.feature.properties.CONTINENT === name) {
        if (!bounds) bounds = L.latLngBounds(layer.getBounds());
        else bounds.extend(layer.getBounds());
      }
    });
    if (bounds && bounds.isValid()) mapInstance.flyToBounds(bounds, {
      padding: [22, 22], maxZoom: 4, duration: 0.8
    });
  }

  function initialize() {
    if (mapInstance || !window.L) return;
    var container = document.getElementById('pathowatchWorldMap');
    if (!container || container.clientWidth === 0) return;

    mapInstance = L.map(container, {
      zoomControl: true,
      scrollWheelZoom: false,
      worldCopyJump: true,
      minZoom: 1.5,
      maxZoom: 7
    }).setView([18, 0], 2);

    // A vector-only world map: no tile provider or API key is required.
    mapInstance.createPane('countryShapes');
    mapInstance.getPane('countryShapes').style.zIndex = 410;

    setStatus('Loading country boundaries…', false);
    fetch('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson')
      .then(function (response) {
        if (!response.ok) throw new Error('Boundary data request failed (' + response.status + ').');
        return response.json();
      })
      .then(function (geojson) {
        countryLayer = L.geoJSON(geojson, {
          pane: 'countryShapes',
          style: featureStyle,
          onEachFeature: function (feature, layer) {
            layer.on({
              mouseover: function (event) {
                if (feature.properties.ADMIN !== selectedCountry) {
                  event.target.setStyle({weight: 1.6, color: '#123b3d', fillOpacity: 0.95});
                }
              },
              mouseout: function () { countryLayer.resetStyle(layer); },
              click: function () { updateDetail(feature); }
            });
          }
        }).addTo(mapInstance);
        setStatus('World map loaded. Select a continent or click a country.', false);
        focusContinent(selectedContinent);
        setTimeout(function () { mapInstance.invalidateSize(); }, 100);
      })
      .catch(function (error) {
        setStatus('The map could not load its country boundaries. Check your internet connection and reload. ' + error.message, true);
      });

    mapInstance.on('click', function () {});
  }

  document.querySelectorAll('[data-continent]').forEach(function (button) {
    button.addEventListener('click', function () {
      initialize();
      focusContinent(button.getAttribute('data-continent'));
    });
  });

  var observer = new MutationObserver(function () {
    if (!section.classList.contains('hidden')) {
      initialize();
      if (mapInstance) setTimeout(function () { mapInstance.invalidateSize(); }, 120);
    }
  });
  observer.observe(section, {attributes: true, attributeFilter: ['class']});

  if (!section.classList.contains('hidden')) initialize();
})();