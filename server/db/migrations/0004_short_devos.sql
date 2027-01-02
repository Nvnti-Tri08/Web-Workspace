PRAGMA foreign_keys=OFF;
--> statement-breakpoint

CREATE TABLE `__new_study_schedules` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`course_schedule_id` text,
	`title` text NOT NULL,
	`study_date` text NOT NULL,
	`start_time` text NOT NULL,
	`end_time` text NOT NULL,
	`description` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`course_schedule_id`) REFERENCES `course_schedules`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint

INSERT INTO `__new_study_schedules` (
	"id", "user_id", "course_schedule_id", "title",
	"study_date", "start_time", "end_time",
	"description", "status", "created_at"
)
SELECT
	"id", "user_id", NULL, "title",
	"study_date", "start_time", "end_time",
	"description", "status", "created_at"
FROM `study_schedules`;
--> statement-breakpoint

DROP TABLE `study_schedules`;
--> statement-breakpoint

ALTER TABLE `__new_study_schedules` RENAME TO `study_schedules`;
--> statement-breakpoint

CREATE TABLE `__new_tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`course_schedule_id` text,
	`title` text NOT NULL,
	`description` text,
	`deadline` integer,
	`priority` text DEFAULT 'medium' NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`course_schedule_id`) REFERENCES `course_schedules`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint

INSERT INTO `__new_tasks` (
	"id", "user_id", "course_schedule_id", "title",
	"description", "deadline", "priority", "status", "created_at"
)
SELECT
	"id", "user_id", NULL, "title",
	"description", "deadline", "priority", "status", "created_at"
FROM `tasks`;
--> statement-breakpoint

DROP TABLE `tasks`;
--> statement-breakpoint

ALTER TABLE `__new_tasks` RENAME TO `tasks`;
--> statement-breakpoint

PRAGMA foreign_keys=ON;
