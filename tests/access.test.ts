import { beforeAll, describe, expect, it } from "vitest";

process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? "postgresql://postgres:local@localhost:54329/matchic_test";
if (!process.env.DATABASE_URL.endsWith("_test")) throw new Error("Refusing to run on a non-test database");

const { prisma } = await import("@/lib/prisma");
const { candidateFormSchema, questionnaireFormSchema } = await import("@/lib/schema");
const { registerUser } = await import("@/lib/dal/auth/registerUser.dal");
const { redeemPasswordReset } = await import("@/lib/dal/auth/redeemPasswordReset.dal");
const { createPasswordReset } = await import("@/lib/dal/auth/createPasswordReset.dal");
const { deleteAccount } = await import("@/lib/dal/auth/deleteAccount.dal");
const { createCandidate } = await import("@/lib/dal/candidates/createCandidate.dal");
const { updateCandidate } = await import("@/lib/dal/candidates/updateCandidate.dal");
const { patchCandidate } = await import("@/lib/dal/candidates/patchCandidate.dal");
const { deleteCandidate } = await import("@/lib/dal/candidates/deleteCandidate.dal");
const { getCandidate } = await import("@/lib/dal/candidates/getCandidate.dal");
const { getCandidates } = await import("@/lib/dal/candidates/getCandidates.dal");
const { findDuplicateCandidate } = await import("@/lib/dal/candidates/findDuplicateCandidate.dal");
const { addPhoto } = await import("@/lib/dal/photos/addPhoto.dal");
const { getPhoto } = await import("@/lib/dal/photos/getPhoto.dal");
const { deletePhoto } = await import("@/lib/dal/photos/deletePhoto.dal");
const { searchNetwork } = await import("@/lib/dal/network/searchNetwork.dal");
const { createShareRequest } = await import("@/lib/dal/network/createShareRequest.dal");
const { answerShareRequest } = await import("@/lib/dal/network/answerShareRequest.dal");
const { revokeShareRequest } = await import("@/lib/dal/network/revokeShareRequest.dal");
const { getShareRequests } = await import("@/lib/dal/network/getShareRequests.dal");
const { createMatch } = await import("@/lib/dal/matches/createMatch.dal");
const { getMatch } = await import("@/lib/dal/matches/getMatch.dal");
const { getMatches } = await import("@/lib/dal/matches/getMatches.dal");
const { moveMatch } = await import("@/lib/dal/matches/moveMatch.dal");
const { createTask } = await import("@/lib/dal/tasks/createTask.dal");
const { createQuestionnaireLink } = await import("@/lib/dal/questionnaires/createQuestionnaireLink.dal");
const { submitQuestionnaire } = await import("@/lib/dal/questionnaires/submitQuestionnaire.dal");
const { consumeRateLimit } = await import("@/lib/dal/security/consumeRateLimit.dal");

const form = (over: object) =>
  candidateFormSchema.parse({
    firstName: "שירה", lastName: "כהנוב", gender: "female", dateOfBirth: "2002-03-04", phone: "0521234567",
    region: "center", city: "כפר חבד", style: "hasidic", shlichut: "yes", maritalStatus: "single",
    networkVisible: true, privateNotes: "סוד", references: [{ name: "הרב לוי", phone: "050" }], ...over,
  });
const photo = { data: new Uint8Array([0xff, 0xd8, 0xff, 1]), format: "image/jpeg" };
let ann = "", bella = "", carol = "", shira = "", mendel = "", shiraPhoto = "";

beforeAll(async () => {
  await prisma.user.deleteMany();
  await prisma.candidate.deleteMany();
  await prisma.rateLimit.deleteMany();
  const make = async (n: string) =>
    (await registerUser({ email: `${n}@example.test`, password: "test-password-1", firstName: n, lastName: "Test", phone: "0500000000" })).id;
  [ann, bella, carol] = [await make("ann"), await make("bella"), await make("carol")];
  await prisma.user.updateMany({ where: { id: { in: [ann, bella, carol] } }, data: { approvedAt: new Date() } });
  shira = (await createCandidate(ann, form({}))).id;
  mendel = (await createCandidate(bella, form({ firstName: "מענדל", lastName: "רובין", gender: "male", dateOfBirth: "2000-01-01", phone: "0539999999" }))).id;
  shiraPhoto = (await addPhoto(ann, shira, photo)).id;
});

describe("a card belongs to one matchmaker", () => {
  it("another matchmaker cannot read, change, delete or touch photos", async () => {
    expect(await getCandidate(bella, shira)).toBeNull();
    expect((await getCandidates(bella)).map((c) => c.id)).toEqual([mendel]);
    await expect(updateCandidate(bella, shira, form({}))).rejects.toThrow("NOT_FOUND");
    await expect(patchCandidate(bella, shira, { status: "on_hold" })).rejects.toThrow("NOT_FOUND");
    await expect(deleteCandidate(bella, shira)).rejects.toThrow("NOT_FOUND");
    await expect(addPhoto(bella, shira, photo)).rejects.toThrow("NOT_FOUND");
    expect(await getPhoto(bella, shiraPhoto)).toBeNull();
    await expect(deletePhoto(bella, shiraPhoto)).rejects.toThrow("NOT_FOUND");
    await expect(createTask(bella, { title: "x", candidateId: shira })).rejects.toThrow("NOT_FOUND");
    await expect(createMatch(bella, mendel, shira)).rejects.toThrow("NOT_FOUND");
    expect(await findDuplicateCandidate(bella, "0521234567")).toBeNull();
  });
  it("the owner can, and duplicates are found by any phone format", async () => {
    expect((await getCandidate(ann, shira))!.privateNotes).toBe("סוד");
    expect(await getPhoto(ann, shiraPhoto)).not.toBeNull();
    expect((await findDuplicateCandidate(ann, "+972 52-123-4567"))!.id).toBe(shira);
  });
});

describe("the network", () => {
  it("shows anonymous results only", async () => {
    const results = await searchNetwork(bella, mendel);
    expect(results.map((r) => r.id)).toEqual([shira]);
    const json = JSON.stringify(results);
    for (const secret of ["שירה", "כהנוב", "0521234567", "כפר חבד", "סוד", ann, "2002"]) expect(json).not.toContain(secret);
  });
  it("cannot be searched for someone else's candidate, and hides cards that opted out", async () => {
    await expect(searchNetwork(carol, mendel)).rejects.toThrow("NOT_FOUND");
    await patchCandidate(ann, shira, { networkVisible: false });
    expect(await searchNetwork(bella, mendel)).toEqual([]);
    await expect(createShareRequest(bella, { candidateId: shira, onBehalfOfId: mendel })).rejects.toThrow("NOT_FOUND");
    await patchCandidate(ann, shira, { networkVisible: true });
  });
  it("opens details step by step", async () => {
    await expect(createShareRequest(bella, { candidateId: shira, onBehalfOfId: shira })).rejects.toThrow("NOT_FOUND");
    await createShareRequest(bella, { candidateId: shira, onBehalfOfId: mendel });
    await expect(createShareRequest(bella, { candidateId: shira, onBehalfOfId: mendel })).rejects.toThrow("REQUEST_EXISTS");
    expect(await getCandidate(bella, shira)).toBeNull();
    expect(JSON.stringify((await getShareRequests(bella)).outgoing)).not.toContain("שירה");

    const preview = (await getCandidate(ann, mendel))!;
    expect(preview.access).toBe("preview");
    for (const secret of ["רובין", "0539999999", "סוד", "הרב לוי"]) expect(JSON.stringify(preview)).not.toContain(secret);

    const { incoming } = await getShareRequests(ann);
    await expect(answerShareRequest(bella, incoming[0].id, true)).rejects.toThrow("NOT_FOUND");
    await expect(answerShareRequest(carol, incoming[0].id, true)).rejects.toThrow("NOT_FOUND");
    const matchId = (await answerShareRequest(ann, incoming[0].id, true))!;
    await expect(answerShareRequest(ann, incoming[0].id, false)).rejects.toThrow("NOT_FOUND");

    const full = (await getCandidate(bella, shira))!;
    expect(full.phone).toBe("0521234567");
    expect(full.privateNotes).toBeNull();
    expect(await getPhoto(bella, shiraPhoto)).not.toBeNull();
    await expect(updateCandidate(bella, shira, form({}))).rejects.toThrow("NOT_FOUND");
    expect(await getCandidate(carol, shira)).toBeNull();

    expect(await getMatch(carol, matchId)).toBeNull();
    expect(JSON.stringify(await getMatch(bella, matchId))).not.toContain("סוד");
    const photosIn = async (userId: string) => (await getMatch(userId, matchId))!.candidateB.candidateImages.length + (await getMatches(userId))[0].candidateB.candidateImages.length;
    expect(await photosIn(bella)).toBe(2);
    await expect(moveMatch(carol, matchId, "dating")).rejects.toThrow("NOT_FOUND");
    await moveMatch(bella, matchId, "dating");
    expect((await getCandidate(ann, shira))!.status).toBe("in_date");
    await moveMatch(ann, matchId, "declined", "אין כימיה");
    expect((await getCandidate(ann, shira))!.status).toBe("active");

    // Closing the access works for both sides at once, and only they can do it.
    await expect(revokeShareRequest(carol, incoming[0].id)).rejects.toThrow("NOT_FOUND");
    await revokeShareRequest(ann, incoming[0].id);
    expect(await getCandidate(bella, shira)).toBeNull();
    expect(await getCandidate(ann, mendel)).toBeNull();
    expect(await getPhoto(bella, shiraPhoto)).toBeNull();
    expect(await photosIn(bella)).toBe(0);
    expect(await photosIn(ann)).toBe(2);
    await expect(revokeShareRequest(ann, incoming[0].id)).rejects.toThrow("NOT_FOUND");
  });
});

describe("questionnaire links", () => {
  it("work once, even when submitted twice at the same moment", async () => {
    const { token } = await createQuestionnaireLink(ann);
    const data = questionnaireFormSchema.parse({ firstName: "דינה", lastName: "גור", gender: "female", dateOfBirth: "2001-01-01", phone: "0541111111", consent: true, privateNotes: "x", status: "found_match", networkVisible: true });
    const results = await Promise.allSettled([submitQuestionnaire(token, data, [photo]), submitQuestionnaire(token, data, [photo])]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const dina = (await getCandidates(ann)).filter((c) => c.firstName === "דינה");
    expect(dina).toHaveLength(1);
    expect(dina[0]).toMatchObject({ needsReview: true, status: "active", networkVisible: false, privateNotes: null });
  });
  it("expire", async () => {
    const { id, token } = await createQuestionnaireLink(ann);
    await prisma.questionnaireLink.update({ where: { id }, data: { expiresAt: new Date(Date.now() - 1000) } });
    const data = questionnaireFormSchema.parse({ firstName: "דינה", lastName: "גור", gender: "female", dateOfBirth: "2001-01-01", phone: "0541111111", consent: true });
    await expect(submitQuestionnaire(token, data, [])).rejects.toThrow("LINK_CLOSED");
  });
});

describe("accounts", () => {
  it("rate limits exactly, also in parallel", async () => {
    const hits = await Promise.all(Array.from({ length: 12 }, () => consumeRateLimit("t", 5, 60)));
    expect(hits.filter(Boolean)).toHaveLength(5);
    await prisma.rateLimit.update({ where: { key: "t" }, data: { resetAt: new Date(Date.now() - 1000) } });
    expect(await consumeRateLimit("t", 5, 60)).toBe(true);
  });
  it("does not register the same email twice in another case", async () => {
    await expect(registerUser({ email: "ANN@example.test", password: "test-password-1", firstName: "a", lastName: "b", phone: "0500000000" })).rejects.toThrow("EMAIL_IN_USE");
  });
  it("reset links work once", async () => {
    const token = await createPasswordReset(carol);
    await redeemPasswordReset(token, "another-password-1");
    await expect(redeemPasswordReset(token, "another-password-2")).rejects.toThrow("RESET_INVALID");
  });
  it("deleting an account needs the password and removes its candidates", async () => {
    await expect(deleteAccount(ann, "wrong")).rejects.toThrow("WRONG_PASSWORD");
    await deleteAccount(ann, "test-password-1");
    expect(await prisma.candidate.count({ where: { id: shira } })).toBe(0);
    expect(await prisma.candidate.count({ where: { id: mendel } })).toBe(1);
  });
});
