import { describe, it, expect } from "vitest";
import { createRationDesk, maskCnic } from "@/lib/ration-desk";

const validFamily = {
  name: "Rashid Ali",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 20000,
};

describe("Feature 1: Families", () => {
  it("R1-a: missing head of family name is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, name: "" });
    expect(result).toEqual({ ok: false, error: "Head of family name is required" });
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R2-a: CNIC without dashes is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, cnic: "4210112345671" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/CNIC/);
    expect(desk.getFamily("4210112345671")).toBeUndefined();
  });

  it("R2-b: valid CNIC format is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, cnic: "42101-1234567-1" });
    expect(result.ok).toBe(true);
    expect(desk.getFamily("42101-1234567-1")?.cnic).toBe("42101-1234567-1");
  });

  it("R3-a: a phone with 10 digits is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, phone: "0300123456" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/phone/i);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R3-b: an 11-digit phone starting with 03 is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, phone: "03123456789" });
    expect(result.ok).toBe(true);
  });

  it("R3-c: a phone not starting with 03 is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, phone: "04123456789" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/phone/i);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R4-a: an area outside the allowed list is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, area: "Saddar" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/area/i);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R4-b: a valid area is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, area: "Malir" });
    expect(result.ok).toBe(true);
  });

  it("R5-a: members 1 is accepted (lower boundary)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 1, income: 5000 });
    expect(result.ok).toBe(true);
  });

  it("R5-b: members 20 is accepted (upper boundary)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 20, income: 100000 });
    expect(result.ok).toBe(true);
  });

  it("R5-c: members 0 is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 0 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/member/i);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R5-d: members 21 is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 21 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/member/i);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R5-e: members 2.5 is refused (not a whole number)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 2.5 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/member/i);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R6-a: income 0 is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, income: 0, members: 4 });
    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R6-b: negative income is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, income: -1 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/income/i);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R6-c: decimal income is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, income: 1000.5 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/income/i);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R7-a: duplicate CNIC is refused and original family remains unchanged", () => {
    const desk = createRationDesk();
    const first = desk.registerFamily({ ...validFamily, name: "Rashid Ali" });
    expect(first.ok).toBe(true);

    const second = desk.registerFamily({ ...validFamily, name: "Another Person" });
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error).toMatch(/CNIC/);

    const stored = desk.getFamily(validFamily.cnic);
    expect(stored?.name).toBe("Rashid Ali");
  });

  it("R8-a: 8000 per person is eligible (boundary)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 5, income: 40000 });
    expect(result).toEqual({ ok: true, status: "eligible" });
  });

  it("R8-b: just above 8000 per person is review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 5, income: 40001 });
    expect(result).toEqual({ ok: true, status: "review" });
  });

  it("R8-c: exactly 12000 per person is review (boundary)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 5, income: 60000 });
    expect(result).toEqual({ ok: true, status: "review" });
  });

  it("R8-d: just above 12000 per person is not eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 5, income: 60005 });
    expect(result).toEqual({ ok: true, status: "not_eligible" });
  });

  it("R8-e: 1 member with income 8000 is eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 1, income: 8000 });
    expect(result).toEqual({ ok: true, status: "eligible" });
  });

  it("R8-f: 8000.33 per person is review (decimal per-person)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 3, income: 24001 });
    expect(result).toEqual({ ok: true, status: "review" });
  });

  it("R9-a: maskCnic hides the middle of the CNIC", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R10-a: invalid input returns error and saves nothing", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, name: "   " });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(typeof result.error).toBe("string");
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });
});
