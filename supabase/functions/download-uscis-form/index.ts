
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    console.log('Starting form download process')
    const formUrl = 'https://www.uscis.gov/sites/default/files/document/forms/g-28.pdf'
    
    // Download the form
    const response = await fetch(formUrl)
    if (!response.ok) {
      throw new Error(`Failed to download form: ${response.statusText}`)
    }

    const formData = await response.arrayBuffer()
    const base64Data = btoa(String.fromCharCode(...new Uint8Array(formData)))

    console.log('Form downloaded successfully')

    return new Response(
      JSON.stringify({
        success: true,
        message: 'G-28 form downloaded successfully',
        fileData: base64Data,
        fileName: 'g-28.pdf'
      }),
      { 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      }
    )

  } catch (error) {
    console.error('Error downloading form:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Failed to download form',
        details: error.toString()
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})
