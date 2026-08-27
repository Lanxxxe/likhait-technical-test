class Category < ApplicationRecord
  has_many :expenses

  before_validation :normalize_name
  before_destroy :reassign_expenses_to_other, prepend: true

  validates :name, presence: true,
                   uniqueness: { case_sensitive: false, message: "already exists" },
                   length: { maximum: 100 }

  private

  # Converts each word to Title Case: "mall of Asia" -> "Mall Of Asia"
  def normalize_name
    return if name.blank?

    self.name = name.to_s.strip.split(/\s+/).map(&:capitalize).join(" ")
  end

  def reassign_expenses_to_other
    if name.to_s.downcase == "other"
      errors.add(:base, "Cannot delete the default 'Other' category")
      throw(:abort)
    end

    other_category = Category.where("LOWER(name) = ?", "other").first_or_create!(name: "Other")
    expenses.update_all(category_id: other_category.id)
  end
end

