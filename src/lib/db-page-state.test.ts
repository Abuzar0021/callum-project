import { describe, expect, it } from "vitest";
import { resolveEntityResult, resolveListResult } from "@/lib/db-page-state";

describe("resolveEntityResult", () => {
  it("maps unconfigured distinctly from missing", () => {
    expect(resolveEntityResult({ status: "unconfigured" })).toEqual({
      kind: "unconfigured",
    });
  });

  it("maps query error distinctly from missing", () => {
    expect(
      resolveEntityResult({ status: "error", message: "ECONNREFUSED (redacted in UI)" }),
    ).toEqual({ kind: "error" });
  });

  it("maps ok+null as missing (honest 404 path)", () => {
    expect(resolveEntityResult({ status: "ok", data: null })).toEqual({
      kind: "missing",
    });
  });

  it("maps ok+entity as ready", () => {
    const data = { slug: "editorial", name: "Editorial" };
    expect(resolveEntityResult({ status: "ok", data })).toEqual({
      kind: "ready",
      data,
    });
  });
});

describe("resolveListResult", () => {
  it("maps unconfigured and error distinctly from empty success", () => {
    expect(resolveListResult({ status: "unconfigured" })).toEqual({
      kind: "unconfigured",
    });
    expect(resolveListResult({ status: "error", message: "timeout" })).toEqual({
      kind: "error",
    });
  });

  it("maps ok+[] as empty, not error", () => {
    expect(resolveListResult({ status: "ok", data: [] })).toEqual({ kind: "empty" });
  });

  it("maps ok+items as ready", () => {
    const data = [{ id: "1" }, { id: "2" }];
    expect(resolveListResult({ status: "ok", data })).toEqual({
      kind: "ready",
      data,
    });
  });
});

describe("category/video route state contracts", () => {
  it("never treats DB error as a missing category/video", () => {
    const categoryError = resolveEntityResult<{ slug: string } | null>({
      status: "error",
      message: "query failed",
    });
    const videoError = resolveEntityResult<{ slug: string } | null>({
      status: "error",
      message: "query failed",
    });
    expect(categoryError.kind).toBe("error");
    expect(videoError.kind).toBe("error");
    expect(categoryError.kind).not.toBe("missing");
    expect(videoError.kind).not.toBe("missing");
  });

  it("treats successful null as missing for 404", () => {
    expect(resolveEntityResult({ status: "ok", data: null }).kind).toBe("missing");
  });

  it("treats successful empty category shelf as empty, not outage", () => {
    expect(resolveListResult({ status: "ok", data: [] }).kind).toBe("empty");
  });
});
