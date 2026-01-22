import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch all jobs with payment schedule information
    const { data: jobs, error: jobsError } = await supabase
      .from('jobs')
      .select('*')
      .eq('user_id', user.id)
      .not('payment_schedule', 'is', null)
      .not('wage_amount', 'is', null)
      .not('pay_day', 'is', null)
      .not('starting_date', 'is', null)

    if (jobsError) {
      throw jobsError
    }

    if (!jobs || jobs.length === 0) {
      return NextResponse.json({
        message: 'No jobs with payment schedules found',
        generated: 0,
      })
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const endDate = new Date(today)
    endDate.setMonth(endDate.getMonth() + 3) // Generate for next 3 months

    let generatedCount = 0
    const errors: string[] = []

    for (const job of jobs) {
      try {
        const startingDate = new Date(job.starting_date!)
        startingDate.setHours(0, 0, 0, 0)

        // Don't generate entries before the starting date
        if (startingDate > endDate) {
          continue
        }

        const startDate = startingDate > today ? startingDate : today
        const payDay = job.pay_day!
        const paymentSchedule = job.payment_schedule!
        const wageAmount = parseFloat(job.wage_amount!.toString())

        // Generate payment dates based on schedule
        const paymentDates: Date[] = []

        if (paymentSchedule === 'monthly') {
          // Monthly: pay on the same day of each month
          let currentDate = new Date(startDate)
          if (currentDate.getDate() < payDay) {
            currentDate.setDate(payDay)
          } else if (currentDate.getDate() > payDay) {
            currentDate.setMonth(currentDate.getMonth() + 1)
            currentDate.setDate(payDay)
          }

          while (currentDate <= endDate) {
            // Handle months with fewer days (e.g., Feb 31 -> Feb 28/29)
            const lastDayOfMonth = new Date(
              currentDate.getFullYear(),
              currentDate.getMonth() + 1,
              0
            ).getDate()
            const actualPayDay = Math.min(payDay, lastDayOfMonth)
            const paymentDate = new Date(
              currentDate.getFullYear(),
              currentDate.getMonth(),
              actualPayDay
            )
            paymentDates.push(paymentDate)
            currentDate.setMonth(currentDate.getMonth() + 1)
          }
        } else if (paymentSchedule === 'weekly') {
          // Weekly: pay on the same day of week
          let currentDate = new Date(startDate)
          const currentDayOfWeek = currentDate.getDay()
          const daysUntilPayDay = (payDay - currentDayOfWeek + 7) % 7
          if (daysUntilPayDay > 0) {
            currentDate.setDate(currentDate.getDate() + daysUntilPayDay)
          } else if (daysUntilPayDay === 0 && currentDate < today) {
            currentDate.setDate(currentDate.getDate() + 7)
          }

          while (currentDate <= endDate) {
            paymentDates.push(new Date(currentDate))
            currentDate.setDate(currentDate.getDate() + 7)
          }
        } else if (paymentSchedule === 'biweekly') {
          // Biweekly: pay every 2 weeks on the same day of week
          let currentDate = new Date(startDate)
          const currentDayOfWeek = currentDate.getDay()
          const daysUntilPayDay = (payDay - currentDayOfWeek + 7) % 7
          if (daysUntilPayDay > 0) {
            currentDate.setDate(currentDate.getDate() + daysUntilPayDay)
          } else if (daysUntilPayDay === 0 && currentDate < today) {
            currentDate.setDate(currentDate.getDate() + 14)
          }

          while (currentDate <= endDate) {
            paymentDates.push(new Date(currentDate))
            currentDate.setDate(currentDate.getDate() + 14)
          }
        }

        // Check which dates already have income entries for this job
        const dateStrings = paymentDates.map((d) => d.toISOString().split('T')[0])
        const { data: existingEntries } = await supabase
          .from('income_entries')
          .select('date')
          .eq('user_id', user.id)
          .eq('job_id', job.id)
          .in('date', dateStrings)

        const existingDates = new Set(
          existingEntries?.map((e) => e.date) || []
        )

        // Create income entries for dates that don't exist
        const entriesToCreate = paymentDates
          .filter((date) => {
            const dateStr = date.toISOString().split('T')[0]
            return !existingDates.has(dateStr) && date >= today
          })
          .map((date) => ({
            user_id: user.id,
            date: date.toISOString().split('T')[0],
            amount: wageAmount,
            source: job.name,
            notes: `Auto-generated from job: ${job.name}`,
            period_type: paymentSchedule,
            job_id: job.id,
            is_one_time: false,
          }))

        if (entriesToCreate.length > 0) {
          const { error: insertError } = await supabase
            .from('income_entries')
            .insert(entriesToCreate)

          if (insertError) {
            errors.push(`Failed to create entries for ${job.name}: ${insertError.message}`)
          } else {
            generatedCount += entriesToCreate.length
          }
        }
      } catch (error: any) {
        errors.push(`Error processing job ${job.name}: ${error.message}`)
      }
    }

    return NextResponse.json({
      message: `Generated ${generatedCount} income entries`,
      generated: generatedCount,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (error: any) {
    console.error('Error generating income entries:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate income entries' },
      { status: 500 }
    )
  }
}

