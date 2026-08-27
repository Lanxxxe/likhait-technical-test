require 'rails_helper'

RSpec.describe "Api::Categories", type: :request do
  describe "GET /api/categories" do
    let!(:food) { Category.create!(name: "Food") }
    let!(:transport) { Category.create!(name: "Transport") }
    let!(:supplies) { Category.create!(name: "Supplies") }

    it "returns all categories" do
      get "/api/categories"

      expect(response).to have_http_status(:success)
      json = JSON.parse(response.body)
      expect(json.length).to eq(3)
      expect(json.map { |c| c["name"] }).to include("Food", "Transport", "Supplies")
    end

    it "returns categories in alphabetical order" do
      get "/api/categories"

      json = JSON.parse(response.body)
      expect(json.map { |c| c["name"] }).to eq([ "Food", "Supplies", "Transport" ])
    end
  end

  describe "POST /api/categories" do
    context "with valid parameters" do
      it "creates a category and returns 201" do
        post "/api/categories", params: { category: { name: "Software" } }, as: :json

        expect(response).to have_http_status(:created)
        json = JSON.parse(response.body)
        expect(json["name"]).to eq("Software")
      end

      it "normalizes input to Title Case" do
        post "/api/categories", params: { category: { name: "mall of Asia" } }, as: :json

        expect(response).to have_http_status(:created)
        json = JSON.parse(response.body)
        expect(json["name"]).to eq("Mall Of Asia")
      end

      it "normalizes lowercase input to Title Case" do
        post "/api/categories", params: { category: { name: "cinema" } }, as: :json

        expect(response).to have_http_status(:created)
        json = JSON.parse(response.body)
        expect(json["name"]).to eq("Cinema")
      end
    end

    context "with invalid parameters" do
      it "returns 422 when name is blank" do
        post "/api/categories", params: { category: { name: "" } }, as: :json

        expect(response).to have_http_status(:unprocessable_entity)
        json = JSON.parse(response.body)
        expect(json["errors"]).to include("Name can't be blank")
      end

      it "returns 422 when category already exists (case-insensitive)" do
        Category.create!(name: "Food")

        post "/api/categories", params: { category: { name: "food" } }, as: :json

        expect(response).to have_http_status(:unprocessable_entity)
        json = JSON.parse(response.body)
        expect(json["errors"]).to include("Name already exists")
      end
    end
  end

  describe "PUT /api/categories/:id" do
    let!(:category) { Category.create!(name: "Groceries") }

    it "updates the category and normalizes name to Title Case" do
      put "/api/categories/#{category.id}", params: { category: { name: "supermarket items" } }, as: :json

      expect(response).to have_http_status(:success)
      json = JSON.parse(response.body)
      expect(json["name"]).to eq("Supermarket Items")
      expect(category.reload.name).to eq("Supermarket Items")
    end

    it "returns 422 when updated name is blank" do
      put "/api/categories/#{category.id}", params: { category: { name: "" } }, as: :json

      expect(response).to have_http_status(:unprocessable_entity)
      json = JSON.parse(response.body)
      expect(json["errors"]).to include("Name can't be blank")
    end

    it "returns 422 when renaming the default 'Other' category" do
      other = Category.create!(name: "Other")
      put "/api/categories/#{other.id}", params: { category: { name: "Different" } }, as: :json

      expect(response).to have_http_status(:unprocessable_entity)
      json = JSON.parse(response.body)
      expect(json["errors"]).to include("Cannot rename the default 'Other' category")
    end
  end

  describe "DELETE /api/categories/:id" do
    let!(:category) { Category.create!(name: "Tech") }
    let!(:other) { Category.create!(name: "Other") }
    let!(:expense) { Expense.create!(description: "Laptop", amount: 1000, category: category, date: Date.today) }

    it "deletes the category and reassigns expenses to 'Other'" do
      expect {
        delete "/api/categories/#{category.id}"
      }.to change(Category, :count).by(-1)

      expect(response).to have_http_status(:no_content)
      expect(expense.reload.category.name).to eq("Other")
    end

    it "returns 422 when attempting to delete the default 'Other' category" do
      delete "/api/categories/#{other.id}"

      expect(response).to have_http_status(:unprocessable_entity)
      json = JSON.parse(response.body)
      expect(json["errors"]).to include("Cannot delete the default 'Other' category")
      expect(Category.exists?(other.id)).to be true
    end
  end
end

