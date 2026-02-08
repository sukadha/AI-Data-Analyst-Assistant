# AI Data Analyst Assistant 📊

A powerful, interactive web application for analyzing CSV datasets with AI-powered insights, dynamic visualizations, and intelligent filtering capabilities.

![AI Data Analyst Assistant](https://img.shields.io/badge/React-18.x-blue.svg)
![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.x-38B2AC.svg)
![Recharts](https://img.shields.io/badge/Recharts-2.x-8884D8.svg)

## ✨ Features

### 📤 **CSV File Upload**
- Drag and drop interface
- Browse files from system
- Support for CSV files up to 200MB
- Instant data parsing and preview

### 🔍 **Smart Filtering**
- **Categorical Filters**: Filter by any categorical column (e.g., Gender)
- **Numeric Range Filters**: Dynamic range sliders for numeric columns
- **Multi-Select Options**: Select multiple values simultaneously
- Real-time data filtering with instant updates

### 📊 **Rich Visualizations**
Five powerful chart types to visualize your data:

1. **Bar Chart** - Compare values across categories
2. **Line Chart** - Visualize trends and patterns
3. **Pie Chart** - Show distribution of categorical data
4. **Histogram** - Analyze frequency distributions
5. **Scatter Plot** - Explore correlations between two variables

### 📈 **Data Analysis**
- **Dataset Overview**: Total rows, columns, and numeric columns
- **Data Preview**: Interactive table view with first 10 rows
- **Statistical Summary**: Min, max, average, and count for all numeric columns
- **Column Selection**: Choose which columns to visualize
- **Axis Customization**: Custom X and Y axis for scatter plots

### 🤖 **Ask AI**
Intelligent question-answering system for your dataset:
- Ask natural language questions
- Get instant AI-powered insights
- Example questions provided
- Analyzes averages, distributions, and correlations
- Smart context-aware responses

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/ai-data-analyst-assistant.git
cd ai-data-analyst-assistant
```

2. **Install dependencies**
```bash
npm install
```

3. **Install required packages**
```bash
npm install recharts
npm install -D tailwindcss postcss autoprefixer
```

4. **Initialize Tailwind CSS**
```bash
npx tailwindcss init -p
```

5. **Configure Tailwind CSS**

Update `tailwind.config.js`:
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

6. **Add Tailwind directives to your CSS**

In your `src/index.css` or `src/App.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

7. **Start the development server**
```bash
npm run dev
```

8. **Open your browser**
Navigate to `http://localhost:5173` (or the port shown in your terminal)

## 📁 Project Structure

```
ai-data-analyst-assistant/
├── src/
│   ├── App.jsx              # Main application component
│   ├── index.css            # Tailwind CSS imports
│   └── main.jsx             # Application entry point
├── public/
│   └── ...
├── package.json
├── tailwind.config.js
├── vite.config.js
└── README.md
```

## 💾 Sample Dataset Format

The application works with CSV files. Example structure for Mall Customers dataset:

```csv
CustomerID,Genre,Age,Annual Income (k$),Spending Score (1-100)
1,Male,19,15,39
2,Male,21,15,81
3,Female,20,16,6
4,Female,23,16,77
5,Female,31,17,40
```

### Supported Column Types:
- **Numeric Columns**: CustomerID, Age, Annual Income, Spending Score
- **Categorical Columns**: Genre (Male/Female)

## 🎯 Usage Guide

### 1. Upload Your Dataset
- Click "Browse files" or drag and drop your CSV file
- File will be automatically parsed and analyzed

### 2. Explore Dataset Overview
- View total rows, columns, and numeric columns
- Access quick statistics about your data

### 3. Filter Your Data
- **Categorical Filters**: 
  - Click on "Genre" dropdown to select categorical column
  - Click "Choose options" to see available values
  - Select/deselect values using checkboxes
  
- **Numeric Filters**:
  - Click "CustomerID" dropdown to select numeric column
  - Use range slider to filter data within specific range

### 4. Preview Data
- Click "View Data Preview" to see your filtered data in table format
- Shows first 10 rows with all columns

### 5. Visualize Data
- Click "Visualize Data" to access charts
- Select chart type: Bar, Line, Pie, Histogram, or Scatter
- Choose columns to visualize
- Toggle "Summary" to see statistical insights

### 6. Ask AI Questions
- Click "Ask AI" button
- Type your question or select from examples:
  - "Which column has the highest average value?"
  - "What is the average age?"
  - "How many males and females?"
  - "What is the average income?"
- Get instant AI-powered insights

## 🎨 Features Breakdown

### Chart Types

#### Bar Chart
- **Purpose**: Compare values across different categories
- **Best For**: Showing individual data points
- **Customization**: Select any numeric column

#### Line Chart
- **Purpose**: Visualize trends over a sequence
- **Best For**: Time series or sequential data
- **Customization**: Select any numeric column

#### Pie Chart
- **Purpose**: Show proportions and percentages
- **Best For**: Categorical data distribution
- **Customization**: Select categorical column (e.g., Gender)

#### Histogram
- **Purpose**: Show frequency distribution
- **Best For**: Understanding data distribution patterns
- **Bins**: Automatically creates 10 bins

#### Scatter Plot
- **Purpose**: Explore relationships between two variables
- **Best For**: Finding correlations
- **Customization**: Select both X and Y axis columns

## 🛠️ Technologies Used

- **React 18** - UI framework
- **Tailwind CSS** - Utility-first CSS framework
- **Recharts** - Charting library for React
- **Vite** - Build tool and development server

## 🎨 Color Scheme

The application uses a dark theme with the following color palette:

- **Background**: Gray-900 (#111827)
- **Cards**: Gray-800 (#1F2937)
- **Text**: White (#FFFFFF)
- **Primary Accent**: Blue-600 (#2563EB)
- **Success**: Green-600 (#16A34A)
- **Warning**: Purple-600 (#9333EA)
- **Danger**: Red-500 (#EF4444)

## 📊 AI Question Examples

The AI can answer various questions about your dataset:

### Statistical Questions
- "Which column has the highest average value?"
- "What is the average age?"
- "What is the average income?"
- "What are the spending score statistics?"

### Distribution Questions
- "How many males and females are in the dataset?"
- "What is the gender distribution?"

### General Questions
- "How many rows are in the dataset?"
- "How many columns are there?"
- "What are the numeric columns?"

## 🔧 Customization

### Adding New Chart Types
To add a new chart type, modify the `App.jsx` file:

1. Import the chart component from recharts
2. Add a new option in the chart type selector
3. Create a data preparation function
4. Add the chart rendering logic

### Extending AI Capabilities
To enhance AI responses, modify the `handleAskAI` function in `App.jsx`:

```javascript
const handleAskAI = async () => {
  // Add your custom logic here
  // Can integrate with OpenAI, Claude, or other AI APIs
};
```

### Custom Styling
Modify Tailwind classes in `App.jsx` or extend the theme in `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      'custom-blue': '#your-color',
    },
  },
},
```

## 📝 Example Questions for Different Datasets

### Sales Data
- "What is the total revenue?"
- "Which product has the highest sales?"
- "What is the average order value?"

### Customer Data
- "What is the customer age distribution?"
- "How many customers by region?"
- "What is the average customer lifetime value?"

### Employee Data
- "What is the average salary by department?"
- "How many employees in each role?"
- "What is the gender distribution?"

## 🐛 Troubleshooting

### CSV Upload Issues
- Ensure your CSV file is properly formatted
- Check that column names don't contain special characters
- Verify file size is under 200MB

### Chart Not Displaying
- Ensure you have numeric data in the selected column
- Check that filteredData is not empty
- Verify recharts is properly installed

### Filter Not Working
- Make sure the column exists in your dataset
- Check data types match (numeric for range filters)
- Verify column names are exact matches

## 🚀 Future Enhancements

- [ ] Export filtered data to CSV
- [ ] Save and load filter configurations
- [ ] Integration with real AI APIs (OpenAI, Claude)
- [ ] Support for Excel files (.xlsx)
- [ ] Advanced statistical analysis
- [ ] Multiple dataset comparison
- [ ] Custom chart color themes
- [ ] Data transformation tools
- [ ] Report generation (PDF export)
- [ ] Collaborative features

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

**Arsala**
- Project: AI Data Analyst Project

## 🙏 Acknowledgments

- Built with React and Recharts
- Styled with Tailwind CSS
- Inspired by modern data analysis tools

## 📞 Support

For issues, questions, or contributions, please open an issue on GitHub.

---

**Made with ❤️ by Arsala**

*Transform your CSV data into actionable insights with AI-powered analysis!*
