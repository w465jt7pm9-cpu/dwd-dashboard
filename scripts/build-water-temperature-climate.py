#!/usr/bin/env python3
"""Build the local 1991–2020 SST references from Copernicus NetCDF subsets."""

import argparse
import json
from pathlib import Path

import numpy as np
import xarray as xr

PREFIX = "C3S-GLO-SST-L4-REP-OBS-SST_"
DATASET = "C3S-GLO-SST-L4-REP-OBS-SST_202506"

# DWD locations are shared by reports when their coordinates coincide.
SUBSETS = {
    "1798833595525": [
        ("Dt.Bucht-Nord", 55.50, 6.00), ("Dt.Bucht-West", 54.43, 5.70),
        ("Ostfr.Kueste", 54.00, 7.25), ("Elbe_1", 54.00, 8.18),
        ("Nordfr.Kueste", 54.75, 7.92),
    ],
    "1798833721538": [
        ("Belte/Sund", 55.50, 10.88), ("Kieler_Bucht", 54.62, 10.54),
        ("Meckl.Bucht", 54.25, 11.42), ("Westl.Ruegen", 54.67, 12.75),
        ("Boddengew.Ost", 54.33, 14.00), ("Westl.Ostsee-Nordost", 55.10, 12.70),
        ("Suedl.Ostsee-Sued", 54.75, 15.50), ("Suedl.Ostsee-West", 55.08, 14.00),
        ("Suedl.Ostsee-Nordost", 55.67, 16.00),
    ],
    "1798833857112": [
        ("Suedoestl.Ostsee", 55.50, 19.00), ("Zentrale_Ostsee", 57.50, 19.70),
        ("Noerdl.Ostsee", 59.25, 20.75), ("Rigaisch.Meerb.", 57.90, 23.30),
    ],
    "1798833971860": [
        ("Fischer", 57.00, 6.20), ("Utsira-Sued", 58.30, 5.40),
        ("Skagerrak", 58.30, 9.80), ("Kattegat", 57.00, 11.40),
    ],
    "1798834084843": [
        ("Dogger", 55.20, 1.80), ("Forties", 57.30, 1.20),
        ("Viking", 59.80, 1.90), ("Utsira-Nord", 60.00, 4.50),
    ],
    "1798834174926": [
        ("Humber", 53.50, 2.30), ("Themse", 52.00, 2.80),
        ("Engl-Kan.E", 50.30, 0.00), ("Str. v. Dover", 50.70, 1.00),
        ("Engl. Kanal-Ost", 50.30, -0.60),
    ],
    "1798834294348": [
        ("Engl-Kan.W", 49.50, -3.70), ("Engl. Kanal-West", 49.60, -3.50),
        ("Irland-S", 50.50, -7.80), ("Isle of Man-S", 53.80, -4.50),
    ],
    "1798834393960": [
        ("Irland-NW", 55.00, -12.50), ("Irland-SW", 51.00, -12.50),
        ("Great Sole Bank", 49.30, -10.00),
    ],
    "1798834507104": [
        ("FitzRoy", 46.00, -10.00), ("Finisterre", 43.50, -10.00),
        ("Portugal-W", 40.00, -10.40), ("Kap Sao Vicente", 37.00, -9.70),
    ],
    "1798834593347": [
        ("zwischen Portugal und Madeira", 35.50, -12.50),
        ("Casablanca-NW", 34.00, -9.00), ("Westl. Gibraltar", 36.00, -8.00),
        ("Gibraltar", 36.00, -5.40),
    ],
    "1798834685758": [
        ("Madeira-N", 34.00, -17.00), ("Teneriffa-NE", 30.00, -15.00),
        ("La Palma-N", 29.10, -17.90),
    ],
    "1798834762469": [
        ("Kanaren-NE", 32.00, -12.00), ("Agadir-SW", 29.90, -11.40),
        ("Fuerteventura-S", 27.50, -14.20),
    ],
    "1798834885734": [("Alboran", 36.00, -3.30), ("Palos", 37.00, -0.40)],
    "1798834974198": [
        ("Ibiza-W", 39.00, 0.70), ("Mallorca-SE", 39.20, 3.70),
        ("Mallorca-N", 41.00, 2.90), ("Golfe du Lion", 42.70, 4.50),
    ],
    "1798835064581": [
        ("Ligurisches Meer", 43.50, 8.40), ("Westlich Korsika/Sardinien", 41.30, 7.50),
        ("Tyrrhenisches Meer-Nord", 41.40, 11.20),
    ],
    "1798835192474": [
        ("Adria-Nord", 44.10, 14.00), ("Adria-Mitte", 42.90, 15.40),
        ("Adria-Sued", 41.60, 17.70), ("Liparische Inseln-N", 38.80, 14.90),
    ],
    "1798835282759": [
        ("Ionisches Meer-Nord", 39.00, 19.00), ("Ionisches Meer-Sued", 37.00, 19.00),
        ("Aegaeis-Nord", 39.00, 25.00), ("Aegaeis-Sued", 36.00, 25.40),
    ],
    "1798835366681": [("Taurus-West", 35.70, 30.00), ("Taurus-Ost", 35.80, 33.20)],
    "1798828568246": [("Biskaya", 46.00, -5.00)],
}

# Approved missing daily interpolations, identified by position and date.
APPROVED_GAPS = {
    "55.50,10.88": [
        "1996-03-02", "1996-03-05", "1996-03-06", "1996-03-16", "1996-03-17",
        "2011-01-14", "2011-03-03",
    ],
    "54.62,10.54": ["2010-02-13", "2010-02-14"],
    "54.67,12.75": [
        "1993-02-11", "1993-02-12", "1993-02-13", "2010-02-01", "2010-02-12",
        "2010-02-13", "2010-02-14", "2010-02-18", "2010-02-25", "2010-02-26",
        "2010-02-27", "2010-02-28",
    ],
    "54.33,14.00": ["1993-02-11"],
    "55.10,12.70": ["2010-02-14", "2010-02-25"],
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_dataset(data, path):
    require(data.attrs.get("subset:datasetId") == DATASET, f"{path}: falsches Dataset")
    require(data.analysed_sst.attrs.get("units") == "kelvin", f"{path}: falsche Einheit")
    times = data.time.values
    require(len(times) == 10958 and str(times[0])[:10] == "1991-01-01"
            and str(times[-1])[:10] == "2020-12-31"
            and np.all(np.diff(times).astype("timedelta64[D]") == np.timedelta64(1, "D")),
            f"{path}: ungültige Zeitachse")


def calculate_point(data, name, lat, lon, source):
    key = f"{lat:.2f},{lon:.2f}"
    y = int(np.searchsorted(data.latitude.values, lat))
    x = int(np.searchsorted(data.longitude.values, lon))
    require(0 < y < len(data.latitude) and 0 < x < len(data.longitude),
            f"{name}: Position nicht von vier Zellen umgeben")
    part = data.isel(latitude=slice(y - 1, y + 1), longitude=slice(x - 1, x + 1))
    lats = part.latitude.values.astype(float)
    lons = part.longitude.values.astype(float)
    fy, fx = (lat - lats[0]) / (lats[1] - lats[0]), (lon - lons[0]) / (lons[1] - lons[0])
    require(0 <= fy <= 1 and 0 <= fx <= 1, f"{name}: Position außerhalb der Rasterzellen")
    weights = np.array([[(1-fy)*(1-fx), (1-fy)*fx], [fy*(1-fx), fy*fx]])
    require(np.isclose(weights.sum(), 1), f"{name}: ungültige Gewichte")
    mask = part["mask"].values
    require(np.isfinite(mask).all() and np.isin(mask, [1, 9]).all(),
            f"{name}: keine vier geeigneten Meereszellen")
    sst = part.analysed_sst.values
    missing_days = ~np.isfinite(sst).all(axis=(1, 2))
    missing_dates = part.time.values[missing_days].astype("datetime64[D]").astype(str).tolist()
    months, counts = np.unique(part.time.values[missing_days].astype("datetime64[M]"),
                               return_counts=True)
    missing = dict(zip(months.astype(str).tolist(), counts.tolist()))
    require(missing_dates == APPROVED_GAPS.get(key, []),
            f"{name}: nicht freigegebene Lücken {missing_dates}")
    daily = (sst * weights).sum(axis=(1, 2)) - 273.15
    values = xr.DataArray(daily, dims=["time"], coords={"time": data.time})
    yearly_months = values.resample(time="MS").mean(skipna=True)
    require(len(yearly_months) == 360 and np.isfinite(yearly_months.values).all()
            and np.all(yearly_months.groupby("time.month").count().values == 30),
            f"{name}: unvollständige Jahresmonate")
    climate = yearly_months.groupby("time.month").mean().values
    require(np.isfinite(climate).all(), f"{name}: ungültige Klimawerte")
    flags, flag_counts = np.unique(mask, return_counts=True)
    return key, [round(float(value), 6) for value in climate], {
        "name": name,
        "position": [lat, lon],
        "source": source,
        "latitudes": lats.tolist(),
        "longitudes": lons.tolist(),
        "weights": weights.tolist(),
        "maskCounts": dict(zip(flags.astype(int).astype(str).tolist(), flag_counts.tolist())),
        "missingDaysByMonth": missing,
        "missingDates": missing_dates,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input_dir", type=Path, help="directory containing Copernicus NetCDF files")
    parser.add_argument("--output-dir", type=Path, default=Path("."))
    args = parser.parse_args()
    references, provenance = {}, {}
    for subset, points in SUBSETS.items():
        source = f"{PREFIX}{subset}.nc"
        path = args.input_dir / source
        with xr.open_dataset(path) as data:
            check_dataset(data, path)
            for name, lat, lon in points:
                key, values, evidence = calculate_point(data, name, lat, lon, source)
                require(key not in references, f"Doppelte Position {key}")
                references[key], provenance[key] = {"name": name, "values": values}, evidence
                print(name, key, flush=True)

    js = "window.WaterTemperatureClimateData = " + json.dumps(
        references, ensure_ascii=False, indent=2
    ) + "\n"
    (args.output_dir / "js" / "water-temperature-climate-data.js").write_text(js, encoding="utf-8")
    (args.output_dir / "data" / "water-temperature-climate-provenance.json").write_text(
        json.dumps(provenance, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"{len(references)} positions generated")


if __name__ == "__main__":
    main()
