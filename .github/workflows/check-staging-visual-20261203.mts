const stagingUrl = process.env.VISUAL_BASE_URL;
const expectedBuild = process.env.EXPECTED_STAGING_BUILD;

if (!stagingUrl || !expectedBuild) {
    throw new Error('缺少 staging 站点地址或目标版本。');
}

const stagingOrigin = new URL(stagingUrl).origin;
const response = await fetch(stagingOrigin, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
const markup = await response.text();

if (!response.ok || !markup.includes(`<meta name="build-version" content="staging - ${expectedBuild} - `)) {
    throw new Error(`staging 版本与预期的 ${expectedBuild} 不一致。`);
}

console.log(`已确认 staging ${expectedBuild}。`);
