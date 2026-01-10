CREATE TYPE "public"."category" AS ENUM('korean', 'western', 'chinese', 'japanese', 'dessert', 'other');--> statement-breakpoint
CREATE TYPE "public"."difficulty" AS ENUM('easy', 'medium', 'hard');--> statement-breakpoint
CREATE TABLE "ingredients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"recipe_id" uuid NOT NULL,
	"name" text NOT NULL,
	"amount" text NOT NULL,
	"unit" text,
	"order" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "instructions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"recipe_id" uuid NOT NULL,
	"step" integer NOT NULL,
	"description" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "recipes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"category" "category" NOT NULL,
	"difficulty" "difficulty" NOT NULL,
	"prep_time" integer NOT NULL,
	"cook_time" integer NOT NULL,
	"servings" integer NOT NULL,
	"image_url" text,
	"is_favorite" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ingredients" ADD CONSTRAINT "ingredients_recipe_id_recipes_id_fk" FOREIGN KEY ("recipe_id") REFERENCES "public"."recipes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "instructions" ADD CONSTRAINT "instructions_recipe_id_recipes_id_fk" FOREIGN KEY ("recipe_id") REFERENCES "public"."recipes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_ingredients_recipe" ON "ingredients" USING btree ("recipe_id");--> statement-breakpoint
CREATE INDEX "idx_instructions_recipe" ON "instructions" USING btree ("recipe_id");--> statement-breakpoint
CREATE INDEX "idx_recipes_category" ON "recipes" USING btree ("category");--> statement-breakpoint
CREATE INDEX "idx_recipes_difficulty" ON "recipes" USING btree ("difficulty");--> statement-breakpoint
CREATE INDEX "idx_recipes_favorite" ON "recipes" USING btree ("is_favorite");--> statement-breakpoint
CREATE INDEX "idx_recipes_created" ON "recipes" USING btree ("created_at");