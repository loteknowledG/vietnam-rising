import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cityFor, selectCandidates, mapPosting } from './update-jobs.js'
test('city mapping respects actual country and accented city names', () => {
  assert.equal(cityFor({country:'vn',city:'Đà Nẵng'}),'danang')
  assert.equal(cityFor({country:'vn',city:'Hà Nội'}),'hanoi')
  assert.equal(cityFor({country:'VN',city:'HCMC'}),'hcmc')
  assert.equal(cityFor({country:'us',city:'Hanoi'}),null)
  assert.equal(cityFor({country:'vn',city:'Phu Quoc'}),null)
})
const job = {id:'123', name:'Frontend Developer', company:{identifier:'Company',name:'Company'}, location:{country:'vn',city:'Da Nang'}, releasedDate:'2026-12-09T00:00:00Z', visibility:'PUBLIC', active:true, postingUrl:'https://jobs.smartrecruiters.com/Company/123'}
test('filter duplicates, nonpublic and non-technical listings', () => {
  assert.equal(selectCandidates([job,job,{...job,id:'2',visibility:'INTERNAL'},{...job,id:'3',name:'Restaurant Manager'}]).length,1)
})
test('retain source timestamp and valid link, reject inactive and mismatched city', () => {
  const result = mapPosting(job,'danang')
  assert.equal(result.sourceUrl,job.postingUrl)
  assert.equal(result.postedDate,'2026-12-09T00:00:00.000Z')
  assert.equal(mapPosting({...job,active:false},'danang'),null)
  assert.equal(mapPosting(job,'hanoi'),null)
  assert.equal(mapPosting({...job,postingUrl:'https://example.com/'},'danang'),null)
})
