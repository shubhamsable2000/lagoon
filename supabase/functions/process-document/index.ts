
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import "https://deno.land/x/xhr@0.1.0/mod.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.33.1'
import * as pdfjs from 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/+esm'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: corsHeaders
    })
  }

  try {
    const { documentId } = await req.json()
    if (!documentId) {
      throw new Error('documentId is required')
    }

    console.log('Processing document:', documentId)

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get the document
    const { data: document, error: documentError } = await supabaseClient
      .from('documents')
      .select('*')
      .eq('id', documentId)
      .maybeSingle()

    if (documentError) {
      console.error("Error fetching document:", documentError)
      throw documentError
    }
    if (!document) {
      throw new Error('Document not found')
    }

    try {
      // Download the PDF file
      const { data: fileData, error: downloadError } = await supabaseClient
        .storage
        .from('pdfs')
        .download(document.file_path)

      if (downloadError) {
        throw downloadError
      }

      if (!fileData) {
        throw new Error('File not found')
      }

      // Set up PDF.js worker
      const workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'
      pdfjs.GlobalWorkerOptions.workerSrc = workerSrc

      // Load and extract text from PDF
      const pdfData = await fileData.arrayBuffer()
      const pdf = await pdfjs.getDocument({ data: pdfData }).promise
      
      let fullText = `Document Analysis [${document.file_name}]\n\n`
      
      // Extract text from each page
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum)
        const textContent = await page.getTextContent()
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ')
        
        fullText += `Page ${pageNum}\n${pageText}\n\n`
      }

      // Update document with extracted text
      const { error: updateError } = await supabaseClient
        .from('documents')
        .update({ 
          text_content: fullText,
          status: 'processed'
        })
        .eq('id', documentId)

      if (updateError) {
        throw updateError
      }

      // Generate summary and key points using OpenAI
      const openaiApiKey = Deno.env.get('OPENAI_API_KEY')
      if (!openaiApiKey) {
        throw new Error('OpenAI API key not configured')
      }

      const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openaiApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: "gpt-4",
          messages: [
            {
              role: "system",
              content: "You are an AI assistant that analyzes legal and immigration documents. Generate a concise summary, extract key points, and suggest relevant questions users might ask about this document."
            },
            {
              role: "user",
              content: `Analyze this document and provide:
              1. A brief summary (2-3 sentences)
              2. 3-5 key points
              3. 3-5 suggested questions users might ask
              
              Document text:
              ${fullText}`
            }
          ]
        })
      })

      if (!openaiResponse.ok) {
        const errorText = await openaiResponse.text()
        throw new Error(`OpenAI API error: ${openaiResponse.status} - ${errorText}`)
      }

      const aiResponse = await openaiResponse.json()
      const aiContent = aiResponse.choices[0].message.content

      // Parse AI response
      const sections = aiContent.split('\n\n')
      const summary = sections[0]
      const keyPoints = sections[1]
        .split('\n')
        .filter((line: string) => line.trim().startsWith('-'))
        .map((point: string) => point.trim().substring(2))
      const suggestedQuestions = sections[2]
        .split('\n')
        .filter((line: string) => line.trim().startsWith('-'))
        .map((question: string) => question.trim().substring(2))

      // Save the summary
      const { error: summaryError } = await supabaseClient
        .from('document_summaries')
        .upsert({
          document_id: documentId,
          summary,
          key_points: keyPoints,
          suggested_questions: suggestedQuestions
        })

      if (summaryError) {
        throw summaryError
      }

      return new Response(
        JSON.stringify({ success: true }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    } catch (error) {
      console.error('Error in text extraction:', error)
      // If text extraction or processing fails, update document status
      const { error: statusUpdateError } = await supabaseClient
        .from('documents')
        .update({ 
          status: 'extraction_failed',
          text_content: 'Text extraction failed. Please try uploading the document again or contact support.'
        })
        .eq('id', documentId)

      if (statusUpdateError) {
        console.error('Error updating document status:', statusUpdateError)
      }

      throw error
    }
  } catch (error) {
    console.error('Error processing document:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message || 'An unexpected error occurred',
        details: error.stack || undefined
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})
