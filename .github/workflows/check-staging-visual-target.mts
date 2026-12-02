const expectedBuild = 'staging - c55612f - ';
const stagingUrl = process.env.VISUAL_BASE_URL;
if (!stagingUrl) throw new Error('缺少 staging 站点地址');

const target = new URL(stagingUrl);
console.log(`::add-mask::${target.hostname}`);
console.log(`::add-mask::${target.origin}`);
const response = await fetch(stagingUrl, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
const markup = await response.text();
if (!response.ok || !markup.includes(`<meta name="build-version" content="${expectedBuild}`)) {
    throw new Error('staging 版本与需采集的提交不一致');
}
console.log('已确认 staging c55612f');
