import { z } from 'zod'

const birthDateSchema = z
  .object({
    year: z.number().int().min(1960),
    month: z.number().int().min(1).max(12),
    day: z.number().int().min(1).max(31),
  })
  .superRefine((value, context) => {
    const date = new Date(value.year, value.month - 1, value.day)
    const isRealDate =
      date.getFullYear() === value.year &&
      date.getMonth() === value.month - 1 &&
      date.getDate() === value.day

    if (!isRealDate) {
      context.addIssue({
        code: 'custom',
        message: '存在する日付を選択してください。',
        path: ['day'],
      })
      return
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (date > today) {
      context.addIssue({
        code: 'custom',
        message: '未来の日付は選択できません。',
        path: ['day'],
      })
    }
  })

const birthTimeSchema = z.object({
  hour: z.number().int().min(0).max(23),
  minute: z.number().int().min(0).max(59),
})

const birthLocationSchema = z.object({
  displayName: z.string().min(1),
  city: z.string().nullable(),
  region: z.string().nullable(),
  country: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timeZone: z.string().nullable(),
})

export const birthDataSchema = z
  .object({
    birthDate: birthDateSchema,
    birthTime: birthTimeSchema.nullable(),
    isBirthTimeUnknown: z.boolean(),
    location: birthLocationSchema.nullable(),
  })
  .superRefine((value, context) => {
    if (!value.isBirthTimeUnknown && value.birthTime === null) {
      context.addIssue({
        code: 'custom',
        message: '出生時間を入力するか、不明を選択してください。',
        path: ['birthTime'],
      })
    }

    if (value.location === null) {
      context.addIssue({
        code: 'custom',
        message: '出生地を選択してください。',
        path: ['location'],
      })
    }
  })
