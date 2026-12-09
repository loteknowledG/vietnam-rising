#!/usr/bin/env node
// Refresh public, published employer listings without login, scraping or paid feeds.
import { mkdir, writeFile, rename } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

export const companies = ['BoschGroup', 'Grab', 'Gameloft', 'Eurofins', 'NielsenIQ', 'SGS', 'AccorHotel', 'KMSTechnology1', 'Ubisoft2']
const cityIds = ['hcmc', 'hanoi', 'danang']
const cityNames = { hcmc: 'Ho Chi Minh City', hanoi: 'Hanoi', danang: 'Da Nang' }
const normalize = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase()
export function cityFor(location) {
  if (String(location?.country).toLowerCase() !== 'vn') return null
  const s = normalize(location.city + ' ' + (location.region ?? ''))
  if (/ho chi minh|hcmc|saigon|sai gon|thu duc|\bhcm\b/.test(s)) return 'hcmc'
  if (/ha noi|hanoi/.test(s)) return 'hanoi'
  if (/da nang|danang/.test(s)) return 'danang'
  return null
}
export function isTech(job) {
  const title = normalize(job.name)
  const fn = job.function?.id ?? ''
  if (/refer a friend|don.t see the job|talent pool|open application/i.test(title)) return false
  return /software|developer|frontend|front.end|backend|back.end|full.stack|devops|\bcloud\b|\bdata\b|\bai\b|machine learning|security|cyber|\bqa\b|test automation|database|\bIT\b|information technology|game programmer|technical artist|ui\/ux|ui designer|ux designer|system engineer/i.test(title)
    || fn === 'information_technology' || fn === 'quality_assurance' || (job.industry?.id === 'computer_games' && /2d artist|vfx artist|game designer|animator|dev tester/i.test(title))
}
async function getJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`${response.status} ${url}`)
  return response.json()
}
async function companyJobs(company) {
  let jobs = [], offset = 0
  for (let page = 0; page < 20; page++) {
    const data = await getJson(`https://api.smartrecruiters.com/v1/companies/${company}/postings?country=vn&limit=100&offset=${offset}`)
    if (!Array.isArray(data.content)) throw new Error('Invalid posting list: ' + company)
    jobs.push(...data.content)
    offset += data.content.length
    if (!data.content.length || offset >= data.totalFound || data.content.length < 100) return jobs
  }
  throw new Error('Pagination limit reached: ' + company)
}
export function selectCandidates(jobs) {
  const seen = new Set()
  const result = []
  for (const job of jobs.sort((a,b) => Date.parse(b.releasedDate) - Date.parse(a.releasedDate))) {
    const city = cityFor(job.location)
    if (!city || !isTech(job) || job.visibility !== 'PUBLIC' || !Number.isFinite(Date.parse(job.releasedDate)) || !job.name || !job.id || !job.company?.identifier) continue
    const key = job.company.identifier + ':' + job.id
    if (seen.has(key)) continue
    seen.add(key)
    result.push({ job, city })
  }
  return result
}
export function mapPosting(detail, city) {
  if (detail.active !== true || detail.visibility !== 'PUBLIC' || cityFor(detail.location) !== city) return null
  const url = new URL(detail.postingUrl)
  if (url.protocol !== 'https:' || url.hostname !== 'jobs.smartrecruiters.com') return null
  if (!Number.isFinite(Date.parse(detail.releasedDate))) return null
  return {
    id: 'sr-' + detail.id, title: detail.name.trim(), company: detail.company.name,
    salary: 'See listing', location: detail.location.city || cityNames[city],
    postedDate: new Date(detail.releasedDate).toISOString(), platformId: 'smartrecruiters',
    sourceUrl: url.href, city, officeAttributes: {
      vibe: detail.location.remote ? 'Remote' : detail.location.hybrid ? 'Hybrid' : 'On-site',
      occupancy: ''
    },
    details: [detail.typeOfEmployment?.label, detail.experienceLevel?.label, detail.department?.label].filter(Boolean).join(' · ')
  }
}
export async function main() {
  // A failed provider or incomplete detail fetch must not overwrite a good snapshot.
  const lists = await Promise.all(companies.map(companyJobs))
  const candidates = selectCandidates(lists.flat())
  const selected = cityIds.flatMap(city => candidates.filter(x => x.city === city).slice(0, 25))
  if (!selected.length) throw new Error('No matching tech roles; existing snapshot retained')
  const jobs = []
  for (let i = 0; i < selected.length; i += 5) {
    const batch = await Promise.all(selected.slice(i, i+5).map(async ({job,city}) => {
      const detail = await getJson(`https://api.smartrecruiters.com/v1/companies/${encodeURIComponent(job.company.identifier)}/postings/${encodeURIComponent(job.id)}`)
      return mapPosting(detail, city)
    }))
    jobs.push(...batch.filter(Boolean))
  }
  if (!jobs.length) throw new Error('No active verified job details; existing snapshot retained')
  const counts = Object.fromEntries(cityIds.map(city => [city, jobs.filter(j => j.city === city).length]))
  const snapshot = { generatedAt: new Date().toISOString(), source: 'SmartRecruiters public employer postings', counts, jobs }
  await mkdir('public/data', { recursive: true })
  // One atomic file contains both data and freshness metadata.
  await writeFile('public/data/job-board.json.tmp', JSON.stringify(snapshot,null,2)+'\n')
  await rename('public/data/job-board.json.tmp','public/data/job-board.json')
  console.log(JSON.stringify({generatedAt:snapshot.generatedAt, counts}))
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().catch(error => { console.error(error); process.exitCode = 1 })
