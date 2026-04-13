export async function getCompanyInsights(domain: string) {
  const apiKey = process.env.TINYFISH_API_KEY;

  if (!apiKey) {
    throw new Error("TINYFISH_API_KEY is missing");
  }

  const url = domain.startsWith("http") ? domain : `https://${domain}`;
  
  const goal = `SPEED CRITICAL: You have a maximum of 3 page navigations. 
    Quickly scan the homepage and at most one 'About' or 'Careers' page. 
    Extract the following structured sales intelligence:
    1. Core products or services.
    2. Main target customers or industries.
    3. Notable recent news or product launches (if visible).
    4. General hiring or growth signals (if easily findable).
    
    Do not exhaustively explore the site. Return the structured data immediately after a shallow scan.`;

  try {
    console.log(`🎣 [TinyFish] Requesting data for ${url}...`);
    
    const response = await fetch("https://agent.tinyfish.ai/v1/automation/run-sse", {
      method: "POST",
      headers: {
        "X-API-Key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        url: url,
        goal: goal,
        browser_profile: "stealth", 
        max_steps: 4, 
      }),
    });

    if (!response.ok) {
      console.error(`🚨 [TinyFish] HTTP Error: ${response.status} ${response.statusText}`);
      throw new Error(`TinyFish API Error: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    
    let resultText = "";
    let buffer = ""; // THE FIX: A buffer to hold broken network chunks!
    let eventCount = 0;

    if (!reader) throw new Error("Failed to initialize stream reader");

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        console.log(`🎣 [TinyFish] Stream closed by server.`);
        break;
      }

      // Add new chunk to whatever was left over in the buffer
      buffer += decoder.decode(value, { stream: true });
      
      // Split by newline, but KEEP the last piece in the buffer if it doesn't end in a newline
      const lines = buffer.split("\n");
      buffer = lines.pop() || ""; 

      for (const line of lines) {
        const trimmedLine = line.trim();
        if (trimmedLine.startsWith("data: ")) {
          const jsonStr = trimmedLine.slice(6).trim();
          
          if (!jsonStr || jsonStr === "[DONE]") continue;

          try {
            const event = JSON.parse(jsonStr);
            eventCount++;
            
            // Log the heartbeat so we know it isn't frozen
            if (eventCount % 5 === 0) {
              console.log(`🎣 [TinyFish] Still streaming... received ${eventCount} events so far.`);
            }

            // Looking for the final payload
            if (event.type === "COMPLETE" || event.status === "COMPLETED") {
              console.log(`✅ [TinyFish] SUCCESS! Found completion event.`);
              
              // Handle both possible structures Tinyfish might use
              const payload = event.resultJson || event.result;
              
              resultText = typeof payload === 'string' 
                ? payload 
                : JSON.stringify(payload);
            }
          } catch (e) {
            console.warn(`⚠️ [TinyFish] JSON parse failed on a chunk. (Length: ${jsonStr.length})`);
            // We log this now instead of silently ignoring it!
          }
        }
      }
    }

    console.log(`🎣 [TinyFish] Scrape finished. Result length: ${resultText.length} characters.`);

    return {
      content: resultText,
      success: resultText.length > 0, // Explicitly fail if we didn't extract text
    };
    
  } catch (error) {
    console.error("🚨 [TinyFish] Fatal Catch Block Error:", error);
    return {
      content: "",
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}