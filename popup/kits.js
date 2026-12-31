/**
 * WhatsTemplate v4.2 — Reply Kits (manual multi-step flows)
 * User inserts each step themselves — no bulk / auto-send
 */
const REPLY_KITS = [
  {
    id: "ecom-order-flow",
    name: "Ecommerce: Order → Review",
    icon: "🛒",
    description: "Typical order journey: confirm → payment/COD → ship → deliver → review.",
    steps: [
      { title: "Order Received", body: "Hi {name},\n\nThank you for your order! 🙏\n\nWe've received it.\nOrder: {order_id}\n\n— {myname}" },
      { title: "COD / Payment Confirm", body: "Hi {name},\n\nPlease confirm:\n📦 Order: {order_id}\n💰 Amount: {amount}\n\nReply YES to confirm.\n\n— {myname}" },
      { title: "Shipped", body: "Hi {name},\n\nYour order {order_id} is on the way.\nTracking: {tracking}\n\n— {myname}" },
      { title: "Delivered", body: "Hi {name},\n\nHope you received order {order_id} in good condition. Any issue? Message us within 48 hours.\n\n— {myname}" },
      { title: "Review Request", body: "Hi {name},\n\nThanks for shopping with us! A short review would help a lot 🌟\n\n— {myname}" }
    ]
  },
  {
    id: "freelancer-deal",
    name: "Freelancer: Lead → Handover",
    icon: "💼",
    description: "From first reply to delivery and testimonial.",
    steps: [
      { title: "Intro", body: "Hi {name},\n\nI'm {myname}. I help with {service}. Happy to learn about your project.\n\n— {myname}" },
      { title: "Follow-up", body: "Hi {name},\n\nJust following up on my previous message. Open to a quick chat when you're free.\n\n— {myname}" },
      { title: "Kickoff", body: "Hi {name},\n\nExcited to start! Please share requirements and assets when ready.\n\n— {myname}" },
      { title: "Progress Update", body: "Hi {name},\n\nUpdate:\n✅ Done: {done}\n🔄 In progress: {progress}\n\n— {myname}" },
      { title: "Handover", body: "Hi {name},\n\nFinal delivery is ready. Please review and share feedback.\n\nThank you!\n{myname}" },
      { title: "Testimonial Ask", body: "Hi {name},\n\nIf you're happy with the work, a short testimonial would mean a lot.\n\n— {myname}" }
    ]
  },
  {
    id: "support-ticket",
    name: "Support: Greet → Close",
    icon: "💬",
    description: "Standard support conversation flow.",
    steps: [
      { title: "Welcome", body: "Hi {name},\n\nWelcome! How can we help today?\n\n— {myname}" },
      { title: "Need details", body: "Hi {name},\n\nCould you share more details or a screenshot so we can help faster?\n\n— {myname}" },
      { title: "Working on it", body: "Hi {name},\n\nThanks — I'm checking this and will update you shortly.\n\n— {myname}" },
      { title: "Resolved", body: "Hi {name},\n\nThis should be resolved now. Please confirm if everything looks good.\n\n— {myname}" },
      { title: "Close", body: "Hi {name},\n\nGlad we could help! Anything else you need?\n\n— {myname}" }
    ]
  },
  {
    id: "lead-nurture",
    name: "Marketing: Lead → Meeting",
    icon: "📈",
    description: "Inbound lead to meeting booked / follow-up.",
    steps: [
      { title: "Lead reply", body: "Hi {name},\n\nThanks for your interest in {service}! Prefer a quick call or details here?\n\n— {myname}" },
      { title: "Book meeting", body: "Hi {name},\n\nPick a time: {meeting_link}\n\n— {myname}" },
      { title: "Reminder", body: "Hi {name},\n\nReminder: we speak on {date} at {time}. See you!\n\n— {myname}" },
      { title: "After call", body: "Hi {name},\n\nThanks for your time. Next step: {next}\n\n— {myname}" }
    ]
  }
];
