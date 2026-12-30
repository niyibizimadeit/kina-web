CREATE TABLE `players` (
	`id` text PRIMARY KEY NOT NULL,
	`nickname` text NOT NULL,
	`nickname_owned` integer DEFAULT false NOT NULL,
	`google_sub` text,
	`character` text,
	`card_back` text,
	`locale` text DEFAULT 'en' NOT NULL,
	`theme` text,
	`is_public` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL,
	`last_seen` integer NOT NULL,
	`banned` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `players_google_sub_unique` ON `players` (`google_sub`);--> statement-breakpoint
CREATE UNIQUE INDEX `players_nickname_owned_unique` ON `players` (lower("nickname")) WHERE "players"."nickname_owned" = 1;--> statement-breakpoint
CREATE TABLE `sessions` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`player_id` text NOT NULL,
	`expires_at` integer NOT NULL,
	FOREIGN KEY (`player_id`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE cascade
);
