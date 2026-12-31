/**
 * WhatsTemplate v4.1 — Industry template packs
 * Safe for personal productivity (manual insert only)
 */
const TEMPLATE_PACKS = [
  {
    id: "ecommerce",
    name: "Ecommerce Store",
    icon: "🛒",
    description: "Order updates, COD, shipping, reviews & support for online stores.",
    templates: [
      {
        title: "Order Received",
        body: "Hi {name},\n\nThank you for your order! 🙏\n\nWe've received it and will confirm details shortly.\n\nOrder: {order_id}\n\n— {myname}",
        category: "Orders",
        folder: "Ecommerce",
        snippet: "/order",
        notes: "First reply after customer places order",
        quickBar: true
      },
      {
        title: "COD Confirmation",
        body: "Hi {name},\n\nPlease confirm your Cash on Delivery order:\n\n📦 Order: {order_id}\n💰 Amount: {amount}\n📍 Address: {address}\n\nReply *YES* to confirm or *NO* to cancel.\n\nThank you!\n{myname}",
        category: "Orders",
        folder: "Ecommerce",
        snippet: "/cod",
        notes: "Confirm COD before dispatch",
        quickBar: true
      },
      {
        title: "Payment Received",
        body: "Hi {name},\n\n✅ Payment received. Thank you!\n\nOrder: {order_id}\nAmount: {amount}\n\nWe'll process and ship your order soon.\n\n— {myname}",
        category: "Orders",
        folder: "Ecommerce",
        snippet: "/paid",
        notes: "After online payment"
      },
      {
        title: "Order Shipped",
        body: "Hi {name},\n\nYour order is on the way! 🚚\n\nOrder: {order_id}\nTracking: {tracking}\n\nYou can track your parcel with the link/number above.\n\n— {myname}",
        category: "Shipping",
        folder: "Ecommerce",
        snippet: "/shipped",
        notes: "Send tracking after dispatch",
        quickBar: true
      },
      {
        title: "Out for Delivery",
        body: "Hi {name},\n\nYour order {order_id} is out for delivery today. Please keep your phone available.\n\nThank you!\n{myname}",
        category: "Shipping",
        folder: "Ecommerce",
        snippet: "/ofd",
        notes: "Day of delivery"
      },
      {
        title: "Delivered",
        body: "Hi {name},\n\nHope you received your order {order_id} in good condition. ✅\n\nIf anything is missing or damaged, please message us within 24–48 hours.\n\nEnjoy!\n{myname}",
        category: "Shipping",
        folder: "Ecommerce",
        snippet: "/delivered",
        notes: "After successful delivery"
      },
      {
        title: "Review Request",
        body: "Hi {name},\n\nThank you for shopping with us! 🌟\n\nIf you loved your order, a quick review would mean a lot and helps other customers.\n\nThank you so much!\n{myname}",
        category: "Marketing",
        folder: "Ecommerce",
        snippet: "/review",
        notes: "Ask for feedback after delivery"
      },
      {
        title: "Out of Stock",
        body: "Hi {name},\n\nSorry — this item is currently out of stock.\n\nWe can:\n1) Notify you on restock\n2) Suggest a similar product\n\nWhat would you prefer?\n\n— {myname}",
        category: "Support",
        folder: "Ecommerce",
        snippet: "/oos",
        notes: "Stock unavailable"
      },
      {
        title: "Refund / Exchange Info",
        body: "Hi {name},\n\nFor returns or exchanges:\n• Contact us within {days} days of delivery\n• Product should be unused with original packaging\n\nShare your order ID ({order_id}) and issue details, and we'll help.\n\n— {myname}",
        category: "Support",
        folder: "Ecommerce",
        snippet: "/refund",
        notes: "Policy reply"
      },
      {
        title: "Where is my order?",
        body: "Hi {name},\n\nThanks for checking in. Here's your update:\n\nOrder: {order_id}\nStatus: {status}\nTracking: {tracking}\n\nIf you need anything else, we're here.\n\n— {myname}",
        category: "Support",
        folder: "Ecommerce",
        snippet: "/wismo",
        notes: "Status inquiry reply",
        quickBar: true
      }
    ]
  },
  {
    id: "freelancer",
    name: "Freelancer / Agency",
    icon: "💼",
    description: "Intros, proposals, follow-ups, invoices and client updates.",
    templates: [
      {
        title: "Introduction",
        body: "Hi {name},\n\nI hope you're doing well.\n\nI'm {myname}, and I help with {service}. I'd love to learn more about your project and see how I can support you.\n\nWould you be open to a short chat this week?\n\nBest regards,\n{myname}",
        category: "Sales",
        folder: "Freelancer",
        snippet: "/intro",
        notes: "Cold or warm intro",
        quickBar: true
      },
      {
        title: "Project Follow-up",
        body: "Hi {name},\n\nJust following up on my previous message about {service}.\n\nHappy to answer questions or share relevant work samples.\n\nLooking forward to hearing from you.\n\n— {myname}",
        category: "Sales",
        folder: "Freelancer",
        snippet: "/followup",
        notes: "Polite follow-up",
        quickBar: true
      },
      {
        title: "Availability / Pricing",
        body: "Hi {name},\n\nThanks for your interest.\n\nFor {service}, typical timelines and investment depend on scope. Share a few details (goals, deadline, references) and I'll send a clear estimate.\n\n— {myname}",
        category: "Sales",
        folder: "Freelancer",
        snippet: "/price",
        notes: "When client asks rates"
      },
      {
        title: "Proposal Sent",
        body: "Hi {name},\n\nI've shared the proposal for your project. Please review and let me know if you'd like any changes.\n\nHappy to jump on a quick call if helpful.\n\n— {myname}",
        category: "Sales",
        folder: "Freelancer",
        snippet: "/proposal",
        notes: "After sending proposal"
      },
      {
        title: "Project Kickoff",
        body: "Hi {name},\n\nExcited to start! ✅\n\nNext steps:\n1) Confirm requirements\n2) Share assets / access\n3) Agree on milestones\n\nI'll keep you updated regularly.\n\n— {myname}",
        category: "Delivery",
        folder: "Freelancer",
        snippet: "/kickoff",
        notes: "After deal closed"
      },
      {
        title: "Progress Update",
        body: "Hi {name},\n\nQuick update on your project:\n\n✅ Completed: {done}\n🔄 In progress: {progress}\n📅 Next: {next}\n\nLet me know if you have feedback.\n\n— {myname}",
        category: "Delivery",
        folder: "Freelancer",
        snippet: "/update",
        notes: "Weekly status",
        quickBar: true
      },
      {
        title: "Invoice / Payment",
        body: "Hi {name},\n\nPlease find the invoice for {service}.\n\nAmount: {amount}\nDue: {date}\n\nPayment details: {payment_info}\n\nThank you!\n{myname}",
        category: "Billing",
        folder: "Freelancer",
        snippet: "/invoice",
        notes: "Request payment"
      },
      {
        title: "Delivery / Handover",
        body: "Hi {name},\n\nYour work is ready. ✅\n\nI've shared the final files / links. Please review and let me know if anything needs adjustment within the revision window.\n\nThank you for the opportunity!\n{myname}",
        category: "Delivery",
        folder: "Freelancer",
        snippet: "/handover",
        notes: "Final delivery"
      },
      {
        title: "Testimonial Request",
        body: "Hi {name},\n\nIt was a pleasure working with you. If you're happy with the results, a short testimonial would mean a lot and help future clients.\n\nThank you either way!\n{myname}",
        category: "Marketing",
        folder: "Freelancer",
        snippet: "/testimonial",
        notes: "Ask for review"
      }
    ]
  },
  {
    id: "support",
    name: "Customer Support",
    icon: "💬",
    description: "Greeting, wait messages, resolve, escalate and closing replies.",
    templates: [
      {
        title: "Welcome / How can we help",
        body: "Hi {name},\n\nWelcome! 👋 How can we help you today?\n\n— {myname}",
        category: "Support",
        folder: "Support",
        snippet: "/hi",
        notes: "First reply",
        quickBar: true
      },
      {
        title: "Please wait",
        body: "Hi {name},\n\nThanks for your message. I'm checking this and will get back to you shortly.\n\n— {myname}",
        category: "Support",
        folder: "Support",
        snippet: "/wait",
        notes: "Need time to check",
        quickBar: true
      },
      {
        title: "Need more details",
        body: "Hi {name},\n\nTo help you faster, could you please share:\n• Order ID (if any)\n• Screenshot of the issue\n• Short description of what happened\n\nThank you!\n{myname}",
        category: "Support",
        folder: "Support",
        snippet: "/details",
        notes: "Gather info"
      },
      {
        title: "Issue Resolved",
        body: "Hi {name},\n\nThis should now be resolved. ✅\n\nPlease confirm if everything looks good on your side. If not, reply here and we'll continue helping.\n\n— {myname}",
        category: "Support",
        folder: "Support",
        snippet: "/resolved",
        notes: "After fixing",
        quickBar: true
      },
      {
        title: "Escalate / Supervisor",
        body: "Hi {name},\n\nI'm escalating this to a specialist so you get the best help. Someone will follow up as soon as possible.\n\nThank you for your patience.\n{myname}",
        category: "Support",
        folder: "Support",
        snippet: "/escalate",
        notes: "Complex cases"
      },
      {
        title: "Business Hours",
        body: "Hi {name},\n\nThanks for reaching out. Our support hours are {hours}.\n\nWe'll respond on the next business day if you're messaging outside these hours.\n\n— {myname}",
        category: "Support",
        folder: "Support",
        snippet: "/hours",
        notes: "After-hours auto-style reply"
      },
      {
        title: "Closing / Anything else",
        body: "Hi {name},\n\nGlad we could help! Is there anything else you need today?\n\n— {myname}",
        category: "Support",
        folder: "Support",
        snippet: "/done",
        notes: "Close conversation"
      }
    ]
  },
  {
    id: "marketer",
    name: "Leads & Marketing",
    icon: "📈",
    description: "Lead replies, meeting booking, no-show follow-ups and soft offers.",
    templates: [
      {
        title: "Lead Reply",
        body: "Hi {name},\n\nThanks for your interest in {service}!\n\nI'd love to understand your goals better. Are you available for a quick call, or prefer details on WhatsApp?\n\n— {myname}",
        category: "Leads",
        folder: "Marketing",
        snippet: "/lead",
        notes: "Inbound lead",
        quickBar: true
      },
      {
        title: "Book a Meeting",
        body: "Hi {name},\n\nYou can pick a time that works for you here:\n{meeting_link}\n\nLooking forward to speaking with you.\n\n— {myname}",
        category: "Leads",
        folder: "Marketing",
        snippet: "/meet",
        notes: "Calendar link"
      },
      {
        title: "Meeting Reminder",
        body: "Hi {name},\n\nFriendly reminder about our meeting on {date} at {time}.\n\nSee you then!\n{myname}",
        category: "Leads",
        folder: "Marketing",
        snippet: "/remind",
        notes: "Before call"
      },
      {
        title: "No-show Follow-up",
        body: "Hi {name},\n\nI missed you on our scheduled call. No worries — would you like to reschedule?\n\nHere's my link again: {meeting_link}\n\n— {myname}",
        category: "Leads",
        folder: "Marketing",
        snippet: "/noshow",
        notes: "After missed meeting"
      },
      {
        title: "Soft Offer",
        body: "Hi {name},\n\nQuick note: we're currently helping clients with {service}. If it's relevant, I can share a short overview or case study.\n\nInterested?\n\n— {myname}",
        category: "Leads",
        folder: "Marketing",
        snippet: "/offer",
        notes: "Gentle nurture"
      },
      {
        title: "Thank You + Next Step",
        body: "Hi {name},\n\nThank you for your time today. As discussed, next step is:\n{next}\n\nI'll follow up on {date}.\n\n— {myname}",
        category: "Leads",
        folder: "Marketing",
        snippet: "/thanks",
        notes: "After discovery call"
      }
    ]
  }
];
