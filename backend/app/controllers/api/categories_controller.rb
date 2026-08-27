class Api::CategoriesController < ApplicationController
  def index
    # Sort alphabetically, but always pin "Other" to the bottom
    sorted = Category.order(:name).sort_by { |c| c.name.downcase == "other" ? 1 : 0 }
    render json: sorted
  end

  def create
    category = Category.new(category_params)

    if category.save
      render json: category, status: :created
    else
      render json: { errors: category.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def update
    category = Category.find(params[:id])

    if category.name.to_s.downcase == "other" && category_params[:name].to_s.downcase != "other"
      render json: { errors: [ "Cannot rename the default 'Other' category" ] }, status: :unprocessable_entity
      return
    end

    if category.update(category_params)
      render json: category
    else
      render json: { errors: category.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    category = Category.find(params[:id])

    if category.destroy
      head :no_content
    else
      render json: { errors: category.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def category_params
    params.require(:category).permit(:name)
  end
end

