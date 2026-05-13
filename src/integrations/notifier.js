async function sendSlackWebhook(webhookUrl, payload) {
  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Slack webhook failed with status ${response.status}`);
  }
}

function createNotifier(config) {
  if (config.notifier === "slack") {
    return {
      async send(eventName, payload) {
        if (!config.slackWebhookUrl) {
          throw new Error("SLACK_WEBHOOK_URL is required when NOTIFIER=slack");
        }

        await sendSlackWebhook(config.slackWebhookUrl, {
          text: `[${eventName}] ${JSON.stringify(payload)}`,
        });
      },
    };
  }

  return {
    async send(eventName, payload) {
      console.log(`[notifier:${eventName}]`, JSON.stringify(payload, null, 2));
    },
  };
}

module.exports = { createNotifier };
