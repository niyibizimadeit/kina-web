CREATE TABLE `player_days` (
	`day` text NOT NULL,
	`player_id` text NOT NULL,
	`is_new` integer DEFAULT false NOT NULL,
	`country` text,
	`source` text,
	`device` text,
	`language` text,
	`opened_link` integer DEFAULT false NOT NULL,
	`started` integer DEFAULT false NOT NULL,
	`finished` integer DEFAULT false NOT NULL,
	`shared` integer DEFAULT false NOT NULL,
	`brought_friend` integer DEFAULT false NOT NULL,
	`trivia` integer DEFAULT 0 NOT NULL,
	`truth_or_dare` integer DEFAULT 0 NOT NULL,
	`amagande` integer DEFAULT 0 NOT NULL,
	`impostor` integer DEFAULT 0 NOT NULL,
	`igisoro` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`day`, `player_id`)
);
--> statement-breakpoint
CREATE INDEX `player_days_player_idx` ON `player_days` (`player_id`);--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL,
	`updated_by` text,
	`updated_at` text NOT NULL
);
