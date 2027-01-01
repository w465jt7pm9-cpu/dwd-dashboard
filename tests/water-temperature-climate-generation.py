import importlib.util
from pathlib import Path

import numpy as np
import xarray as xr

path = Path(__file__).resolve().parents[1] / "scripts/build-water-temperature-climate.py"
spec = importlib.util.spec_from_file_location("climate_generator", path)
generator = importlib.util.module_from_spec(spec)
spec.loader.exec_module(generator)

times = np.arange("1991-01-01", "2021-01-01", dtype="datetime64[D]").astype("datetime64[ns]")
sst = np.full((len(times), 2, 2), 278.15)
sst[times.astype("datetime64[M]") == np.datetime64("1992-02")] = 283.15
for day in ("2010-02-13", "2010-02-14"):
    sst[times == np.datetime64(day), 0, 0] = np.nan
mask = np.ones_like(sst)
data = xr.Dataset(
    {
        "analysed_sst": (("time", "latitude", "longitude"), sst),
        "mask": (("time", "latitude", "longitude"), mask),
    },
    coords={"time": times, "latitude": [54.6, 54.65], "longitude": [10.5, 10.55]},
)

key, values, evidence = generator.calculate_point(data, "Kiel", 54.62, 10.54, "test.nc")
assert key == "54.62,10.54"
assert evidence["missingDaysByMonth"] == {"2010-02": 2}
assert evidence["missingDates"] == ["2010-02-13", "2010-02-14"]
assert abs(values[1] - (5 + 5 / 30)) < 0.000001
assert values[0] == 5

data.analysed_sst.values[times == np.datetime64("2010-02-13"), 0, 0] = 278.15
data.analysed_sst.values[times == np.datetime64("2010-02-15"), 0, 0] = np.nan
try:
    generator.calculate_point(data, "Kiel", 54.62, 10.54, "test.nc")
except ValueError as error:
    assert "nicht freigegebene Lücken" in str(error)
else:
    raise AssertionError("A different missing day in the same month must fail")
data.analysed_sst.values[times == np.datetime64("2010-02-15"), 0, 0] = 278.15
data.analysed_sst.values[times == np.datetime64("2010-02-13"), 0, 0] = np.nan

data.analysed_sst.values[times == np.datetime64("2011-01-01"), 0, 0] = np.nan
try:
    generator.calculate_point(data, "Kiel", 54.62, 10.54, "test.nc")
except ValueError as error:
    assert "nicht freigegebene Lücken" in str(error)
else:
    raise AssertionError("An unapproved missing day must fail the calculation")

data.analysed_sst.values[times == np.datetime64("2011-01-01"), 0, 0] = 278.15
data["mask"].values[0, 0, 0] = 2
try:
    generator.calculate_point(data, "Kiel", 54.62, 10.54, "test.nc")
except ValueError as error:
    assert "Meereszellen" in str(error)
else:
    raise AssertionError("A land cell must fail the calculation")
print("Climate generator weighting, approved gaps and land checks passed")
