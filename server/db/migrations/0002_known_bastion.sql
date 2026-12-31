ALTER TABLE `course_schedules` RENAME TO `subjects`;
--> statement-breakpoint
ALTER TABLE `subjects` ADD COLUMN `description` text;
--> statement-breakpoint
ALTER TABLE `notes` RENAME COLUMN `course_schedule_id` TO `subject_id`;
--> statement-breakpoint
ALTER TABLE `study_schedules` RENAME COLUMN `course_schedule_id` TO `subject_id`;
--> statement-breakpoint
ALTER TABLE `tasks` RENAME COLUMN `course_schedule_id` TO `subject_id`;