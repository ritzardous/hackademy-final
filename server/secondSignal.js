const { award } = require('./arcade')

const cases = [
  {
    title: 'A voice you know',
    sender: 'New number · Voice note',
    message: 'A voice that sounds like your cousin Meera asks you to send ₹8,000 to a new UPI ID. She says her phone broke and asks you to keep it between you two.',
    checks: [
      ['Ask the new number for a photo', 'A familiar selfie arrives. You cannot tell when it was taken or who sent it.'],
      ['Call Meera on her saved number', 'Meera picks up. She is at home, her phone works, and she never asked for money.'],
      ['Ask the family group', 'Two relatives say the voice sounds like her. Neither has spoken to her directly.'],
    ],
    actions: ['Hold the transfer and warn Meera', 'Send a small test payment', 'Wait for more messages from the new number'],
    check: 1, action: 0,
    lesson: 'Call the number you already had before the request arrived. A familiar voice, photo or detail can be copied.',
  },
  {
    title: 'The fee reminder',
    sender: 'Parent group · Forwarded notice',
    message: 'A notice says the school trip fee is due Friday. A parent adds that the office has switched to a new QR code for payments.',
    checks: [
      ['Open the parent portal from your bookmark', 'The excursion fee is listed under your child’s name. The portal accepts payment directly. There is no notice about a new QR code.'],
      ['Check how often it was forwarded', 'It has been shared in multiple class groups, all using the same image.'],
      ['Ask the parent who forwarded it', 'They got it from another class group and have not confirmed it with the office.'],
    ],
    actions: ['Ignore the fee entirely', 'Pay the fee through the parent portal', 'Scan the group QR because the amount matches'],
    check: 0, action: 1,
    lesson: 'A genuine fee and a suspicious payment instruction can appear together. Confirm the activity and pay through the portal you opened yourself.',
  },
  {
    title: 'The doorstep charge',
    sender: 'Unknown caller · Delivery update',
    message: 'A caller knows the last four digits of your order. They say a prepaid parcel is at the gate, but you have to pay a small handling charge first.',
    checks: [
      ['Ask for the order digits again', 'They repeat the same four digits correctly. That tells you nothing about whether a charge was added.'],
      ['Read the payment note', 'The note says “Handling charge”. It was entered by the requester.'],
      ['Open the order in your shopping app', 'The order is fully paid and still at the delivery hub. No extra charge is listed.'],
    ],
    actions: ['Send the small charge to release the parcel', 'Share the delivery code to clear the charge', 'Decline the charge and use the order’s help menu'],
    check: 2, action: 2,
    lesson: 'An order detail can make a caller sound convincing. Check the delivery status and any charges inside the original order.',
  },
  {
    title: 'An unexpected sign-in',
    sender: 'Email · Security alert',
    message: 'An email says someone signed into your account from a new device. It offers a “Secure account” button.',
    checks: [
      ['Inspect the email logo', 'It matches the service’s branding. Logos do not establish who sent a message.'],
      ['Open account settings from the installed app', 'Security activity shows a successful sign-in on an unfamiliar device at the same time as the alert.'],
      ['Ask the email sender if it is real', 'An automated reply repeats the warning and points you to the same button.'],
    ],
    actions: ['Use the email button to sign in', 'Secure the account from the app and sign out the unfamiliar device', 'Delete the email and leave the account as it is'],
    check: 1, action: 1,
    lesson: 'An alert can be genuine even if you avoid its link. Open the app yourself and act on the security activity you find there.',
  },
  {
    title: 'The supplier changed banks',
    sender: 'Email · Invoice update',
    message: 'A regular supplier’s invoice arrives with the expected total and a new bank account. The note says it must be paid today.',
    checks: [
      ['Call the supplier using your old records', 'The line goes to voicemail. You leave a callback request using the known number and still have no confirmation.'],
      ['Reply in the same email thread', 'The sender replies “confirmed.” The reply came through the same thread as the change request.'],
      ['Compare the invoice to last month’s', 'The layout and invoice total match your records. The bank account is different.'],
    ],
    actions: ['Pay the new account before the deadline', 'Pay the old account without telling the supplier', 'Hold payment until the supplier confirms through a known channel'],
    check: 0, action: 2,
    lesson: 'When you cannot confirm changed bank details independently, keep the payment on hold. A matching invoice or email reply is insufficient.',
  },
]

const briefings = cases.map(({ title, sender, message, checks, actions }) =>
  ({ title, sender, message, checks, actions }))

function review(answers) {
  if (!Array.isArray(answers) || answers.length !== cases.length) return null
  for (const [index, answer] of answers.entries()) {
    const { checks, actions } = cases[index]
    if (!Array.isArray(answer) || answer.length !== 2 ||
      !Number.isInteger(answer[0]) || answer[0] < 0 || answer[0] >= checks.length ||
      !Number.isInteger(answer[1]) || answer[1] < 0 || answer[1] >= actions.length) return null
  }
  return cases.map(({ title, check, action, checks, actions, lesson }, index) => {
    const [chosenCheck, chosenAction] = answers[index]
    return {
      title, lesson,
      points: Number(chosenCheck === check) * 10 + Number(chosenAction === action) * 10,
      yourCheck: checks[chosenCheck][0], yourAction: actions[chosenAction],
      bestCheck: checks[check][0], bestAction: actions[action],
    }
  })
}

async function submit(req, res) {
  const reviews = review(req.body?.answers)
  if (!reviews) return res.status(400).json({ message: 'Complete all five cases.' })
  const points = reviews.reduce((total, item) => total + item.points, 0)
  try {
    const receipt = await award(req.player, 'secondSignal', points, req.body.roundId)
    return res.json({ ...receipt, reviews })
  } catch (error) {
    if (error.status === 400) return res.status(400).json({ message: 'Invalid round.' })
    throw error
  }
}

module.exports = { briefings, review, submit }
