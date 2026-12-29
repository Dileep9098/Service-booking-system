import assert from "node:assert/strict";
import test from "node:test";
import CustomerProfile from "../models/customerProfileModel.js";
import Address from "../models/addressModel.js";
import ProviderProfile from "../models/providerProfileModel.js";
import City from "../models/cityModel.js";
import ServiceArea from "../models/serviceAreaModel.js";
import ServiceCategory from "../models/serviceCategoryModel.js";
import Service from "../models/serviceModel.js";
import Booking from "../models/bookingModel.js";
import BookingStatusHistory from "../models/bookingStatusHistoryModel.js";
import BookingAssignment from "../models/bookingAssignmentModel.js";
import ProviderDocument from "../models/providerDocumentModel.js";
import ProviderAvailability from "../models/providerAvailabilityModel.js";
import { calculateAdvancePaise } from "../utils/bookingFinance.js";

test("marketplace models compile", () => {
  const models = [
    CustomerProfile,
    Address,
    ProviderProfile,
    City,
    ServiceArea,
    ServiceCategory,
    Service,
    Booking,
    BookingStatusHistory,
    BookingAssignment,
    ProviderDocument,
    ProviderAvailability
  ];
  for (const model of models) {
    assert.equal(typeof model.find, "function");
  }
});

test("advance calculation uses integer paise and 20 percent", () => {
  assert.equal(calculateAdvancePaise({ initialEstimatePaise: 100000 }), 20000);
  assert.equal(calculateAdvancePaise({
    initialEstimatePaise: 12345,
    advancePercentage: 20
  }), 2469);
});

test("advance calculation rejects invalid monetary input", () => {
  assert.throws(
    () => calculateAdvancePaise({ initialEstimatePaise: 100.5 }),
    /non-negative integer/
  );
  assert.throws(
    () => calculateAdvancePaise({ initialEstimatePaise: 10000, advancePercentage: 101 }),
    /between 0 and 100/
  );
});
