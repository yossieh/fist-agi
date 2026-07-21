export type InboxConversation = { id: string; name: string; initials: string; phone: string; preview: string; time: string; unread: number; status: string; owner: string; intent: string; value: string; tags: string[]; agent: string };

export const demoConversations: InboxConversation[] = [
  {id:"demo-1",name:"Elena Rossi",initials:"ER",phone:"+39 333 284 9012",preview:"Yes, Thursday afternoon works for me.",time:"2m",unread:2,status:"Open",owner:"Maya",intent:"Book a product demo",value:"€4,800",tags:["High intent","Inbound"],agent:"Sales Concierge"},
  {id:"demo-2",name:"Marcus Lee",initials:"ML",phone:"+1 415 555 0194",preview:"My order still hasn’t arrived.",time:"8m",unread:1,status:"Needs attention",owner:"Jordan",intent:"Delivery issue",value:"$189",tags:["SLA risk","Customer"],agent:"Support Guide"},
  {id:"demo-3",name:"Aisha Bello",initials:"AB",phone:"+234 803 440 1280",preview:"Can I move the appointment to Friday?",time:"24m",unread:0,status:"Open",owner:"AI agent",intent:"Reschedule booking",value:"$320",tags:["Booking"],agent:"Booking Coordinator"},
  {id:"demo-4",name:"Noah Williams",initials:"NW",phone:"+44 7700 900128",preview:"Thanks — that answers everything.",time:"1h",unread:0,status:"Resolved",owner:"AI agent",intent:"Plan question",value:"£1,200",tags:["Qualified"],agent:"Sales Concierge"},
];
