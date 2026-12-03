import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// PII / compensation exposure scan for committed text content.
//
// Scope (per README "Private FAQ disclosure model"): this scan covers ONLY content that ships
// in this repo — source, public artifacts, top-level docs, API handlers, scripts. It is not a
// runtime input filter. User-submitted text in form fields and chat messages is governed by
// the API handlers' prompt-boundary tests and the JD review scanner, not by this file.
//
// Reveal-resistance note: this repository is open source. The literal values being protected
// (specific phone numbers, ZIPs, residential city / state strings) are not present in this
// file. The blocklist is encoded as SHA-256 digests of normalized lowercase forms, so a reader
// of the source learns the categories the scan covers but not the underlying values. Generic
// shape-only patterns (any US-format phone number, any dollar-amount, any SSN shape) are kept
// as literals because the patterns themselves reveal no candidate-specific information. Note
// this is a reveal-resistance property, not a cryptographic one: the digests are unsalted
// SHA-256 over low-entropy inputs (state names, ZIPs, phone numbers), which is attackable
// offline by a motivated party with a dictionary; see SECURITY "Reveal-resistant PII evals" for
// the attacker model and why a keyed hash was not used.

const root = process.cwd();

const SCAN_ROOTS = [
  "api",
  "public",
  "scripts",
  "src",
  "index.html",
  "vercel.json",
  "README.md",
  "SECURITY.md",
  "EVIDENCE.md",
  "ROADMAP.md",
  "INTENT.md",
  "CLAUDE.md",
  "PROJECT_CONTEXT.md",
  "docs",
  "ops",
  ".github",
];

const SCAN_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".cjs",
  ".json",
  ".md",
  ".txt",
  ".html",
  ".css",
  ".yml",
  ".yaml",
]);

const EXCLUDED_PATH_FRAGMENTS = [
  "node_modules",
  "dist",
  ".vercel",
  ".next",
  ".turbo",
  "package-lock.json",
  // The scan file itself contains generic shape patterns it matches against — exclude.
  "src/test/pii-scan.test.ts",
];

// Test fixtures (e.g. synthetic JD strings with salary ranges) are excluded from shape-based
// scans because they are not shipped content. Hash-based literal scans still run against
// fixtures, so candidate-specific literals cannot hide in a test file.
const TEST_FILE_REGEX = /\.test\.(ts|tsx|js|mjs|cjs)$/;

// --- Shape-based scanners (categories named openly; reveals nothing candidate-specific) ---

interface ShapePattern {
  id: string;
  category: string;
  pattern: RegExp;
}

const SHAPE_PATTERNS: ShapePattern[] = [
  {
    id: "us-phone-shape",
    category: "US-format phone number",
    pattern: /(?<![\w\d])(?:\+?1[-.\s]?)?\(?[2-9][0-9]{2}\)?[-.\s]?[2-9][0-9]{2}[-.\s]?[0-9]{4}(?![\w\d])/,
  },
  {
    id: "ssn-shape",
    category: "US SSN-shaped string",
    pattern: /\b\d{3}-\d{2}-\d{4}\b/,
  },
  {
    id: "dob-shape",
    category: "Date-of-birth-shaped string",
    pattern: /\b(?:0?[1-9]|1[0-2])\/(?:0?[1-9]|[12][0-9]|3[01])\/(?:19|20)\d{2}\b/,
  },
  {
    id: "dollar-amount",
    category: "Specific dollar-amount figure",
    pattern: /\$\s?\d{1,3}(?:[,.]\d{3})*(?:[KkMm]\b|\b)/,
  },
  {
    id: "comp-range-k",
    category: "Compensation range in K notation",
    pattern: /\b\d{2,4}\s?[Kk]\s?[-–—]\s?\d{2,4}\s?[Kk]\b/,
  },
  {
    id: "comp-range-mixed",
    category: "Compensation range in mixed notation",
    pattern: /\$?\d{2,4}[Kk],?\s?(?:to|through|[-–—])\s?\$?\d{2,4}[Kk]/,
  },
];

// --- Hash-based literal blocklist ---
//
// Each entry is the SHA-256 hex digest of a normalized lowercase form of a sensitive literal
// (residential city, state-as-residence, ZIP, specific phone). The literal itself never
// appears here. The scan tokenizes file content into 1-to-N-word lowercase n-grams, hashes
// each, and reports any match. Phone-shape strings are normalized to digits-only before
// hashing so format variation does not bypass the check.
//
// Categories represented (no order, no labels — order rotates when entries are added):
//   - residential city / town (single-word and multi-word)
//   - state-as-residence
//   - specific ZIP
//   - specific personal phone (digits-only)
//   - pursued employer label (from the private role-context presets)
//   - applied-for role title (from the private role-context presets)
//
// To extend the blocklist: compute `sha256(normalize(literal))` and append, where normalize is
// the same lowercase word-tokenize-and-space-join used by the scan (see `normalizeLiteral`).
// For the original residential/contact entries that is identical to `literal.toLowerCase()`.
// Do not commit the literal alongside the hash.

const BLOCKED_LITERAL_HASHES = new Set<string>([
  // Backfilled 2026-12-02: every pipeline employer name that does not already appear on a
  // public surface as a client, tool, or provider reference, plus retired target-key slugs.
  "8e3f5e915594cdb4ef687b3c65e4706ffa0abefadc91934f0add9ce4570e4700",
  "2894a4ec5dd0f105fba9bc8192042285b23e2e42cacb79133435a4fd2eaa01b5",
  "ec99ce30dc2316d9362882f1588cd4b034a332f82641e9cb773f61306151f9de",
  "e214fdf90c1468b95bee38c2a584e4fad2814619d8c92dd2a6c30eec0adcfa73",
  "04ab4cf5826130b16024008488b9dbaf1069eeb2bffb23f5f8720c8f75ddea68",
  "9bdb70301490848088357655e73b821dc34aedf2f7d5a8ef596248767e6531a2",
  "c9fd53f3265ef99703dc177a8a07849da6c3797fd3cb7992d3b800fc47c65b05",
  "53b69ef92c836777382b9551b7f44ec0ccbd1ebe0f643a15b3df206465e6adbc",
  "9d96d9d5b1addd7e7e6119a23b1e5b5f68545312bfecb21d1cdc6af22b8628b8",
  "670d6bd161a7255a9c23a3439ce370ff93edafea7702274bd82ac03186e9581e",
  "297e057d5c1d7e4406ffa82c00cebc602a13e7e040db4e7c4f4e8c5c1bb5bb29",
  "c6d23c17cfe50d9bfa8351ca2141f9ee4e9e09fe8a8daa89c350514c1b808f76",
  "8c6e8e8b9a0eb98305639756502e98756b16f2ee31ce90c2df072ca2e354ec08",
  "e73b79a0b10f8cdb6ac7dbe4c0a5e25776e1148784b86cf98f7d6719d472af69",
  "96eebba49dbbf422d245f02290f9d4ed0eb02da9daa6bbceefb162800ff42481",
  "7331374f7091259f57ba778220a7b53e74277f71e603205aaca793aa10f7596c",
  "dfff30d188055f20aaa1610f29102805528465bbad91709ded764e8899f5ad2b",
  "9e70c1f6c84aaf4ba04c92f9e53179e40e2fc074442b356e5bbfbde3ab9adec7",
  "1c3abc98ce4f7a01d369c124415bda7c3da2519822c3ba7df1e863c4f312753e",
  "6439e11f08d1beb4c428ac21af60f589d4159799e1443d899d4578116aeacacf",
  "80c2cf6c838c5e6821c887ac50c93bb373c846b6446fad57335ca775f1fd2a11",
  // Backfilled 2026-12-02: every applied-for title in the private pipeline, open or closed,
  // so a retired pursuit's title cannot come back as public hero copy.
  "d4b4ead3e797bf06cfa8317fd3d0b006a7463885283558cc34b048de7c8b46d2",
  "b189b6ff2bcf337322462231b37286d4d929f992aba4612785d8ee0f39c65619",
  "38fbaf2b2a5b1227b21488577f5a3bf9d9066c5a0de11fc7bdf916b516b55c7a",
  "a01e0c8321cf7a1ba4ce2f7b3bf5a8f6878ef7520e93b04b76d11b9ef9e25c36",
  "47a644bd3aec5cf6dfbd2a1843e350f133cc5fed0224d91b600ca3a51fc9de91",
  "f09b76044b36bf8c3ad7bbb180e54be0674077b24c52c3d24c973ac7b65f6545",
  "972fc12ae97cbee30076bfa01ad9642726bc7387515442cf07c61aaaf8e628d7",
  "5285daf7d899f3b62c4d4392f287a4d0d48642627aabb963afe3c1c4885887ae",
  "1e3e5e0248b6e9ccfd05d0f0e4a701bea1670110ecaa88d0edd4ac0349f438a8",
  "1be90de8f0691270ebd2cb5f91caeed6c88060046297d6e1062f1b0063996197",
  "ee303d8cebbca6643153ab68fbd84aeccb3758a30dab9233d72d08c78d1d7e10",
  "6a787df5afae2b0b6456d48754fdba51ca3b6607b1b1ad29b441bb939ed47656",
  "c5ec4bd93436e55fea1c4facebfe2e2f914acca7abd3298601e397753bb8810c",
  "a0d7a207e3b2729b34d17b77819889bc6c0f8b325714e2e8de9d1570d8bce659",
  "a90404460e177cea05d0ec83fd6bd862e9476c27ed97214e784046d2db037a03",
  "ab551c0dc505b4ceec96d90f8cbc8ec5ce1ccb19c97b1400ae6a0048c4088b74",
  "71606418d25365e9ebf73f2aeb68930487c7771f6b1282eabb5552534e402aa4",
  "8548628acce4c877fb0b8dea0b6cdeef5babf31f85557e7ab3580d516e3dce51",
  "0e66ddbc078df019ebacb646107ef413d6b3376be215dd02d3d5d8afb1ee28b7",
  "8c471c256da9fac07ebcf709a22ad3690e146a87def49770dd643603b6f1825f",
  "5b3e815874f8119432bceadea18898c385ab330c59979f0bebd6d4771535bc44",
  "06fa5028adaea5384d77a39e02bc0a2249da91bbdac5a584f42f8bb335920133",
  "bb1ad01fc4fe0cabba4916261935b402056283e65e77ce08d29ee0349d791ff8",
  "ed5351ba2e5b32031aa750e38f9be1c847b8bff6559bede3591e8c39fd3bbf47",
  "23d80fdafd2e328e10b669bab6c2a5f7a95dad96c470e048cc4fbdc5e5396618",
  "763b94a6862e368d2d458ce6d864eb289fe084896c8555977a9306f2c0efa47f",
  "48eae1128cea4f957e23314f9b042af3824f27f8187c537b54fb25bbc3190a66",
  "b8acf04dafe692d74e3b1223293a361d147cf4221f7b0c68a6aa086a21f6a72c",
  "de97c87d99d3cf1684dd26a2b7a959d6fa4c16854dfacec477e1f1c9333dd066",
  "c06ffc8311ec0556d1db703ffcceca550d4d49ef536514af3422373898227aed",
  "bcd896b2fbff897a6f7999f8f6d4d10c53a7acb6197f0c31dd0444fa83fb3387",
  "4bda91568cb4c0146d077743035b6367d28eeb4732ad193eaefa5ceaaa84df87",
  "45396ce1e3b535edb2be709606b3983a8333eef55439281f02088509924feecf",
  "d704306b0c34e134be73eb8263cecb384d597e4c5db9bdf6c6faa753db48bc63",
  "73f256e392531230762c231b5259fda3ba5e9317751b2264cf1e8b6e32d9e641",
  "5d083d94b79c07ff81117ee941b27404ac43e316b5c1aa15f998dc85ccf4f637",
  "b66e3aae58b53294229cd9e92e6b9b95e248419071ad8f1600eddd95ccbfdb94",
  "c2e95523bdc28aa973a8504d266071cbad16c5841fce6086981638f21a155bab",
  // Backfilled 2026-12-02: preset employer labels and applied-for titles added since the
  // last sync. Order is not meaningful. Labels that are also public references on this site
  // (an LLM provider named in docs, a public-identity literal) are deliberately left out.
  "7842a71a9cfd5ddbc63a3c262762020120b3d5f169c4bcf0ba46ec7a8d2402fa",
  "24415532349ddf70d3550bba448ed17c6faa8b74933206b562a15488f38162ee",
  "cec3ced1034cf4f9a28093f239cdc18fc8a83ee1174c50a14af43011aea83448",
  "b62325d62da528c305805276b33bd9494f6c8c3d25a27b73961d1275a39e76f4",
  "d548c5b83fa61d8e3bd86ad42a7ffea9b7c86e3f9d8095c1577d3e1270bb9420",
  "d31b342bacb7ab4cc7d6234325f500aa6dfe2099ebc98b08c7707194d1945cb5",
  "4c8f530d2b6c431708bcb2bda649beaef1672b46647440030acb4f726d00c7d2",
  "b5a02c03da52c17059edbdc27b37a59d0e2ebd13d96eefac69e5f36df0c23861",
  "e69f64149edae6b1d1ab7df7267c12b60ac44d9b113d1b37a3d33ca6e589751c",
  "7114188c696a2905a2534cbc337b6c5bc605de5d3a88af856162b288504c11d9",
  "c4d6d9a6f473ab3b38ea5a0f249833f95b769c96e28b2fb56cd3865e0d8c966d",
  "6c2f164d8e611ad5679cfeccd53db990a43d2ae62131a883c8c10297c9016201",
  "dafb9847fdbf98ed97d07e73c27c38fb0c63107e80adce0014612e698c5c7645",
  "85262adf74518bbb70c7cb94cd6159d91669e5a81edf1efebd543eadbda9fa2b",
  "34cbe93efda0522a9d72d677c563175e6b255f7016e3aac2a4729849e42c6505",
  "fcc290a140efe69623f8bc33c12b69a8f07e9bddc36c9bc7b64fab9bc640292b",
  "fdf2243873d6da4f08fbbaa67e4559df90685d8afbadfa83f1f996c98354be4b",
  "e406694b2fe8041d3c1401daff0555b95c2553980714171a04d6f58d0581a3a0",
  "5d94a8cd4cb2ea3a4628df1ec41be2189695986737e67a8cbae040ad086f75db",
  "65819e198c32566ae994e481fd6ab4f725a3c16e916102713a58f22d291aed0b",
  "609040ceac34559b1c3e27f756ae9a3e60974ded97c513a283cc01daf3b76c84",
  "3e2819ddf33ea664304986228bafca1c7af4cbb514400c45c85b8c909cdff723",
  "fc67129ea8fe8366137c16f64d590ccb77f46ed33fd57b3de2f7aea438f0a706",
  "6e8b10534daec01306d70c917cf89004f1e990528240f08c9449da05e5b0c89f",
  "a8bc68fa51fd88030c9a60dcbb9117713a568c9c20be9553cb22c50cac538b9c",
  "ed5b098a043912088a7976451d5584fb1aff1a965b27bf9ca02282d323e050ee",
  "a0aadfc140df8f339fd255908bfd371e9ec82f9434b707e7cdb04270c5b65b85",
  "40dceebf439dee723639ea6aed8fa07672db1de06e60f60ca9d3921f0fe0971a",
  "8ff313d9066446d481967d713492a5ac5e3de4d587d2efc7a07432e425406691",
  // Pursued employer labels and applied-for role titles; see README target routing.
  // Application presets live in a private JSON outside the repository. These digests are the
  // normalized (lowercased, punctuation-stripped, single-spaced) label, sourceRole, and optional heroTitle of each
  // entry, so CI fails reveal-resistantly if a tracked file names one. A company legitimately
  // named on public surfaces as an AI usage provider is excluded, as is any title too short to
  // be distinctive. Regenerate from the private file when an application is added or closed.
  "22972aaf01800caeb35da2fbf5f395509c084a818cbb65663ea40c6758e18fa4",
  "c9629fc422c960bf417f34c5fddcf81252644b67245d64b04d4fb8c95ad713b1",
  "ea340acba45df9023ecdf1cd1e7500fbc3204073544e916a427bd55be541f9d8",
  "608adad96dd502b1c3e6c47e460e489fabd0c75e6446eed1ec83a7f5d6f5ab6a",
  "22cfdf386b9da44a9a9df04c246bf0d325efba71c88ad9c8a637d411241a6e67",
  "a89821a6490f81fe97a562e94b5c11078169ce602b2419dcb21500a461271749",
  "ab7d0a36ecbe10c286f92a49bffb57ed6bf5bc6c3a3e15967f3ea8d028316969",
  "daddae77e3a98292051d234f126bd236744208480231b8c957ae71285d95f356",
  "b769a6983b42d565e79bb4f3f534623453f301d39784e57804a649a67ea05327",
  "21ad7a8f5c2c423652634ac34b3f43e81aaacd639e957bc85d85c470a74e18e1",
  "478ae12b08623f00c71da4cc4a4d4d2f9f07a9e9b7d71a6e8701cbf4b6cbf939",
  "31a3cfc66f8259ed15963e1830c36a8d22b4022185c29a8f2117ceb8fda9c383",
  "2bc2bb8352a3f3bf984773b38b210606276761b0ecc4b3cce46e97d54ba4614b",
  "6171b6243aaf7ac82744791b84f89eb393dc40a203bf740047a7564eff072471",
  "a1f7f0fab9e505ecb7297977e87d5726a8682d53f54ace4af87e7916d515e92b",
  "68727090903ace2cd81d13f8fd48900f5fcc94d607b5efc366411da90da77bb1",
  "c4adc0f0440a6c653eaa5add9a984c035c0dc369be12adaf2e09801ccfd7950f",
  "00c15d8c74cca397d8f38bfbd4ae2b780325b8555305a74f6221959e3b2a8e24",
  "099d99207621c661aae69e18b2f25bf98852117210cbd40d961561d2c39f6f54",
  "101958dadd6e2fb541d15585dddbf9f4d3873ebb6f8d93ff17da748a99304c35",
  "42406423ef420fbc619bd059041efaa2ec74b1e79131f55b28f0462cea50bf17",
  "50393f9087cbe207bb9602e8667ad60f229847cb616c9528b95d1a9f09bd9a20",
  "5212212020c4726af05261ca465b47da98b9604d7e24a26365491bc9f3914b30",
  "689c4596c22952c35396f35e6f533928dcdde4f2cccd9585a88be0bb09e19086",
  "7e854ee3abc2d3c4c03729e1293f484055cb0e4f9c1cfbd3abc34d67e3587c73",
  "8e12938d3bebcd4067d59b91a59a3a1d5857c91283743ac9b36b047c56242a72",
  "a5790b06f63b7c1646f0de34b44fc108377a02fb07aa60b83aaff44deed06398",
  "b08ecb838237ea331e31e019db512cffa1590f9f2054fc478fbe0268279c0c3e",
  "b9ab2ce785f2d841508afa8fcf3a5bc30f1e41911a85346af450218d57a4a899",
  "7af4eb5ac8227ab185361db6217c9a769036ca6560adea24bec701205b274c4a",
  "81ed819781a4af6bfb7644c5ad89cd7a346914ccae204a9e5a20a6adf2806c01",
  "37cf68e2c5ef8d45478af32ab02b7c613846eece551bdf19d28b8a890ddcaba2",
  "e853b4e183ed08708fa41b2f88448464fcfd3b5e1b60d5ab5be260189df707b0",
  "22c464aaa9a6ecf8e0f6f62fcf93da5b3789bb62963b43a58cdb5c162e55c27b",
  "3b3516aad1d9e72e7d091dbac082583ac9842af1dc624474ea61349417ea2690",
  "1979f5032e4c12d0c6d58adb4676ff7fa16114be026f896625b69ceeaee3644d",
  "6af26b77f27408d066fea7df4f52680259888ee97167b2706fd939d301c3f35e",
  "43c43a2afb1f8acf6c2ef218a190cfd791db9748b76689939bd0d2eeea0df645",
  "8e15381496e3e9bb525d0b750a968fdc1898cf6b4cc3fe03fbb792a02a86fcfa",
  "d4ef0c1431e0c1d35909a8e83d10903023a7d85fe83d148355165f9e5778a808",
  "fe32241fed65e4d85f6fe00ea5c7edb9b288ef35872d31a9b277543a005b63b6",
  "4536faf305f8553013fff3859219b8bdc0683bdbeeb00159618153e228248dee",
  "ec0e436990118cccf8dd923d5a0c931f1e6c33226edca199090d481508399491",
  "d7618e0f953bf494f39f5870f0dbd7f3ce312d24254009bf19df71323ac46fbf",
  // Added 2026-12-02: two new pipeline entries (employer label and applied-for title each).
  "e876b6b92561a45728c7127d349901c992a031cd6ebfe086b683d62bf2c0227f",
  "f319c604692b7c0981329ca41a3c19bf61be61edfddc3f922bf3af94c4a4f44c",
  "651b2c67d53613630734935b1b7ac642f500543630d5833c277383eb12e5f182",
  "ce7b25547961a0c57edc06dfdb2955c52eabbd4b6bc9a6326d166e7ca4312c39",
]);

// Allowlist of hashes that match by design (contexts where the literal is legitimate, e.g. a
// public regulatory project reference rather than a residence signal). Stored as
// `sha256(line.toLowerCase())` so the legitimate context never has to appear in this file.
const ALLOWED_LINE_HASHES = new Set<string>([
  // Public ai-transformation hero title that also matches a private applied-for title. Exact line only.
  "ea383f8b7f9de778ce56f485a35ba473b1a95cd5a131ff56f676d9a61387eecf",
  // Legitimate non-residential / regulatory-anchor reference. Hash of the lowercased full line.
  "2263976cde56cedf778112fdbc0c6c286e778cdec2d67d235182052312b6e36a",
  // Reviewed historical target label and negative fixtures; exact lines only.
  "8ad9eb35cc11e43ffaeaa4b316475583ac2c1d5e4a86050e5953c912b9c8adfd",
  "8bc75d716d996d768a45ba687c5ad11ef69d06a739e3e86ec7983beac6223ce4",
  "8997da75fbf0592006aa0bb0b736e83ea568e8dd12f3179acae930cbbfc17384",
]);

// Widest n-gram the scan hashes. Must cover the longest normalized blocklisted phrase
// including the current private application titles.
const MAX_NGRAM = 9;

function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

function tokenizeLine(line: string): string[] {
  // Word tokens of letters/digits/apostrophes. Lowercased.
  return (line.toLowerCase().match(/[a-z0-9'']+/g) ?? []) as string[];
}

// The form a blocklisted literal is hashed in: the same tokenization the scan applies to
// file content, joined by single spaces. Maintainers compute new digests locally as
// sha256(normalizeLiteral(value)); never call it on a protected value inside a committed test.
function normalizeLiteral(literal: string): string {
  return tokenizeLine(literal).join(" ");
}

function ngrams(tokens: string[], n: number): string[] {
  if (tokens.length < n) return [];
  const out: string[] = [];
  for (let i = 0; i + n <= tokens.length; i++) {
    out.push(tokens.slice(i, i + n).join(" "));
  }
  return out;
}

function digitRuns(line: string): string[] {
  // Strip non-digits per maximal numeric run, then return runs of length >= 10 (phone-length)
  // including any longer runs sliced to 10-digit windows.
  const runs = line.match(/\d+/g) ?? [];
  const out: string[] = [];
  for (const run of runs) {
    if (run.length >= 10) {
      for (let i = 0; i + 10 <= run.length; i++) {
        out.push(run.slice(i, i + 10));
      }
    }
  }
  return out;
}

function digitRunsFromContiguous(line: string): string[] {
  // Build phone candidates by gluing digits across light separators (-, ., space, parens).
  // Returns 10-digit windows from each glued run.
  const glued = line.replace(/[^\d]/g, "");
  const out: string[] = [];
  if (glued.length >= 10) {
    for (let i = 0; i + 10 <= glued.length; i++) {
      out.push(glued.slice(i, i + 10));
    }
  }
  return out;
}

// --- File collection ---

function collectFiles(targetPath: string): string[] {
  const abs = join(root, targetPath);
  const stats = (() => {
    try {
      return statSync(abs);
    } catch {
      return null;
    }
  })();
  if (!stats) return [];
  if (stats.isFile()) return [abs];
  if (!stats.isDirectory()) return [];
  const out: string[] = [];
  for (const entry of readdirSync(abs)) {
    const child = join(abs, entry);
    if (EXCLUDED_PATH_FRAGMENTS.some((frag) => child.includes(frag))) continue;
    const childStat = statSync(child);
    if (childStat.isDirectory()) {
      out.push(...collectFiles(relative(root, child)));
    } else if (SCAN_EXTENSIONS.has(extname(child).toLowerCase())) {
      out.push(child);
    }
  }
  return out;
}

const allCollectedFiles = SCAN_ROOTS.flatMap((p) => collectFiles(p)).filter(
  (file) => !EXCLUDED_PATH_FRAGMENTS.some((frag) => file.includes(frag)),
);
const shippedFiles = allCollectedFiles.filter((file) => !TEST_FILE_REGEX.test(file));
// Hash-based scans run against shipped files AND test fixtures, since the specific literals
// must not leak into a fixture either.
const filesForLiteralScan = allCollectedFiles;

// --- Tests ---

// One line against the blocklist: allowlisted lines pass, otherwise every token, n-gram up to
// MAX_NGRAM, and phone-shaped digit run is hashed and compared. Shared by the scan and its
// positive control so the two cannot drift apart.
function lineHitsBlocklist(line: string): boolean {
  if (ALLOWED_LINE_HASHES.has(sha256(line.toLowerCase()))) return false;
  const tokens = tokenizeLine(line);
  const candidates = new Set<string>();
  for (let n = 1; n <= MAX_NGRAM; n++) {
    for (const ng of ngrams(tokens, n)) candidates.add(ng);
  }
  for (const tok of tokens) candidates.add(tok);
  for (const phoneCandidate of digitRuns(line)) candidates.add(phoneCandidate);
  for (const phoneCandidate of digitRunsFromContiguous(line)) candidates.add(phoneCandidate);
  for (const candidate of candidates) {
    if (BLOCKED_LITERAL_HASHES.has(sha256(candidate))) return true;
  }
  return false;
}

// Positive-control sentinels. Built by reversing a nonsense string at runtime so the phrase
// itself never appears as adjacent tokens in this file (which the scan also reads). One is a
// single token, one is seven tokens: proving MAX_NGRAM still covers a full role title.
const reverse = (value: string) => value.split("").reverse().join("");
const SENTINEL_SINGLE = reverse("lenitnesnacsiip");
const SENTINEL_TITLE = reverse("neves xis evif ruof eerht owt lenitnes");
BLOCKED_LITERAL_HASHES.add(sha256(SENTINEL_SINGLE));
BLOCKED_LITERAL_HASHES.add(sha256(normalizeLiteral(SENTINEL_TITLE)));

describe("PII / compensation exposure scan", () => {
  it("collects a non-empty file set so the scan cannot silently pass", () => {
    expect(shippedFiles.length).toBeGreaterThan(10);
  });

  for (const shape of SHAPE_PATTERNS) {
    it(`does not expose ${shape.id} (${shape.category}) in shipped content`, () => {
      const violations: { file: string; line: number }[] = [];
      for (const file of shippedFiles) {
        const content = readFileSync(file, "utf8");
        content.split("\n").forEach((line, idx) => {
          if (shape.pattern.test(line)) {
            violations.push({
              file: relative(root, file),
              line: idx + 1,
            });
          }
        });
      }
      if (violations.length > 0) {
        // Intentionally do NOT echo the matched substring in the error message — a shape match
        // (phone-shaped, dollar-amount, etc.) can still be the exact sensitive value. Reporting
        // only the pattern category, file, and line keeps CI logs / issue pastes from leaking it;
        // the author opens the file locally at that line to inspect the actual hit.
        const detail = violations.map((v) => `  ${v.file}:${v.line}`).join("\n");
        throw new Error(
          `Shape pattern "${shape.id}" (${shape.category}) matched ${violations.length} location(s):\n${detail}`,
        );
      }
    });
  }

  it("does not expose any blocklisted literal (hash-based scan)", () => {
    if (BLOCKED_LITERAL_HASHES.size === 0) return;
    const violations: { file: string; line: number }[] = [];
    for (const file of filesForLiteralScan) {
      const content = readFileSync(file, "utf8");
      const lines = content.split("\n");
      lines.forEach((line, idx) => {
        if (lineHitsBlocklist(line)) violations.push({ file: relative(root, file), line: idx + 1 });
      });
    }
    if (violations.length > 0) {
      // Intentionally do NOT echo the matched substring in the error message — it would defeat
      // the reveal-resistant design. The file:line location is enough for the editor to locate
      // the line and inspect locally.
      const detail = violations.map((v) => `  ${v.file}:${v.line}`).join("\n");
      throw new Error(
        `Hash-based literal scan matched ${violations.length} location(s):\n${detail}\n\n` +
          `If a match is legitimate (e.g. a non-residential reference), allowlist the line by ` +
          `computing sha256 of the lowercased full line and adding it to ALLOWED_LINE_HASHES ` +
          `in src/test/pii-scan.test.ts.`,
      );
    }
  });

  // Positive control for the hash scan itself: a line carrying a blocklisted single token or a
  // blocklisted seven-word phrase must be flagged, and an ordinary line must not. Guards
  // against the scanner going inert (tokenizer, n-gram ceiling, or digest normalization drift).
  it("flags blocklisted tokens and multi-word phrases and passes ordinary lines", () => {
    expect(lineHitsBlocklist(`  sourceRole: "${SENTINEL_SINGLE}",`)).toBe(true);
    expect(lineHitsBlocklist(`  sourceRole: "${SENTINEL_TITLE.replace(/ /g, ", ")}",`)).toBe(true);
    expect(lineHitsBlocklist("  sourceRole: \"Learning Systems Program Lead\",")).toBe(false);
  });

  // Positive controls — allowlisted identifiers must appear so the scan is wired to real
  // content. Failing this test means the file set is wrong, not that allowlisted strings are
  // missing from any specific file.
  it("confirms allowlisted name, email, and region appear in shipped content", () => {
    const haystack = shippedFiles.map((file) => readFileSync(file, "utf8")).join("\n");
    expect(haystack).toMatch(/Sam Rogers/);
    expect(haystack).toMatch(/hire@sam-rogers\.com/);
    // The previous public address was retired on 2026-11-10; no surface should list it.
    expect(haystack).not.toMatch(/\bsam@sam-rogers\.com/);
    expect(haystack).toMatch(/SF Bay Area/);
    expect(haystack).toMatch(/Salt Lake City/);
  });

  // Negative control on the normalizer: the candidate's own public name and region must not
  // hash into the blocklist, so a blocklist regeneration that accidentally included a public
  // value would fail here rather than silently rejecting every public surface.
  it("does not blocklist public identity literals", () => {
    for (const literal of ["Sam Rogers", "SF Bay Area", "Salt Lake City", "OpenAI"]) {
      expect(BLOCKED_LITERAL_HASHES.has(sha256(normalizeLiteral(literal)))).toBe(false);
    }
  });
});
