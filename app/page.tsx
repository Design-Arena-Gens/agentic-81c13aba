'use client'

import { useState } from 'react'

interface Lead {
  company: string
  website: string
  description: string
  source: string
}

export default function Home() {
  const [industry, setIndustry] = useState('')
  const [location, setLocation] = useState('')
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const scrapeLeads = async () => {
    if (!industry.trim()) {
      setError('Please enter an industry')
      return
    }

    setLoading(true)
    setError('')
    setLeads([])

    try {
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ industry, location }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to scrape leads')
      }

      setLeads(data.leads)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const downloadCSV = () => {
    const headers = ['Company', 'Website', 'Description', 'Source']
    const csvContent = [
      headers.join(','),
      ...leads.map(lead =>
        [lead.company, lead.website, lead.description, lead.source]
          .map(field => `"${field.replace(/"/g, '""')}"`)
          .join(',')
      )
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `leads-${industry.replace(/\s+/g, '-')}-${Date.now()}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              🤖 Free AI Lead Scraper
            </h1>
            <p className="text-gray-600 mb-8">
              Discover leads from any industry - 100% free, no API costs
            </p>

            <div className="space-y-4">
              <div>
                <label htmlFor="industry" className="block text-sm font-medium text-gray-700 mb-2">
                  Industry *
                </label>
                <input
                  id="industry"
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="e.g., restaurants, real estate, tech startups, dental clinics"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                  Location (optional)
                </label>
                <input
                  id="location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., New York, San Francisco, London"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <button
                onClick={scrapeLeads}
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Scraping Leads...
                  </>
                ) : (
                  '🔍 Find Leads'
                )}
              </button>
            </div>
          </div>

          {leads.length > 0 && (
            <div className="bg-white rounded-lg shadow-xl p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  Found {leads.length} Leads
                </h2>
                <button
                  onClick={downloadCSV}
                  className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200"
                >
                  📥 Download CSV
                </button>
              </div>

              <div className="space-y-4">
                {leads.map((lead, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition duration-200"
                  >
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      {lead.company}
                    </h3>
                    {lead.website && (
                      <a
                        href={lead.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:text-indigo-800 text-sm mb-2 block"
                      >
                        🔗 {lead.website}
                      </a>
                    )}
                    <p className="text-gray-600 text-sm mb-2">{lead.description}</p>
                    <span className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                      Source: {lead.source}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 bg-white rounded-lg shadow-xl p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">How it works:</h3>
            <ul className="list-disc list-inside space-y-2 text-gray-600">
              <li>Searches multiple public directories and databases</li>
              <li>Scrapes Wikipedia business listings</li>
              <li>Finds companies from open business registries</li>
              <li>100% free - no API keys or costs required</li>
              <li>Download results as CSV for easy import</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
