import { describe, expect, it } from "vitest";
import { resolveMatrixLocation } from "./location.js";
import { EventType } from "./types.js";

describe("resolveMatrixLocation", () => {
  it("returns location payload for a valid Matrix geo URI", () => {
    const result = resolveMatrixLocation({
      eventType: EventType.Location,
      content: {
        body: "Meet here",
        geo_uri: "geo:52.520008,13.404954;u=25",
      },
    });

    expect(result?.context).toMatchObject({
      LocationLat: 52.520008,
      LocationLon: 13.404954,
      LocationAccuracy: 25,
      LocationSource: "pin",
      LocationIsLive: false,
    });
    expect(result?.text).toContain("52.520008");
    expect(result?.text).toContain("13.404954");
  });

  it("ignores malformed percent escapes in Matrix geo URI parameters", () => {
    expect(() =>
      resolveMatrixLocation({
        eventType: EventType.Location,
        content: {
          body: "bad location",
          geo_uri: "geo:52.520008,13.404954;u=%",
        },
      }),
    ).not.toThrow();
    expect(
      resolveMatrixLocation({
        eventType: EventType.Location,
        content: {
          body: "bad location",
          geo_uri: "geo:52.520008,13.404954;u=%",
        },
      }),
    ).toBeNull();
  });
});
