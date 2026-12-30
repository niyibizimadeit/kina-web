CREATE TABLE `daily_runs` (
	`player_id` text NOT NULL,
	`day` text NOT NULL,
	`answers` text NOT NULL,
	`score` integer NOT NULL,
	`ms` integer NOT NULL,
	PRIMARY KEY(`player_id`, `day`)
);
--> statement-breakpoint
CREATE TABLE `daily_sets` (
	`day` text PRIMARY KEY NOT NULL,
	`theme` text NOT NULL,
	`question_ids` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `questions` (
	`id` text PRIMARY KEY NOT NULL,
	`theme` text NOT NULL,
	`difficulty` text NOT NULL,
	`text_rw` text NOT NULL,
	`text_en` text NOT NULL,
	`options_rw` text NOT NULL,
	`options_en` text NOT NULL,
	`answer` integer NOT NULL,
	`source_url` text NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`review_note` text,
	`checked_by` text,
	`checked_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `questions_status_idx` ON `questions` (`status`);--> statement-breakpoint
CREATE INDEX `questions_theme_idx` ON `questions` (`theme`);