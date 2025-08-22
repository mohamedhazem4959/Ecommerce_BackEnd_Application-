const Faq = require('../models/faq-models.js');
const catchAsync = require('../utils/catch-async-utils.js')
const { StatusCodes } = require('http-status-codes')
exports.getAllFaq = catchAsync(async (req, res) => {
    const faq = await Faq.find()
    if (!faq || faq.length === 0) {
        return res
            .status(StatusCodes.NOT_FOUND)
            .json({ msg: 'FAQ list is empty' });
    }
    res.status(StatusCodes.OK).json({ msg: 'FAQ list: ', data: faq })
})

exports.addNewFaq = catchAsync(async (req, res) => {
    const { question, answer } = req.body;
    const faq = await Faq.create({ question: question, Answer: answer });
    res.status(StatusCodes.CREATED).json({ mg: 'added new FAQ ', data: faq });
})

exports.updateFaq = catchAsync(async (req, res) => {
    const faqId = req.params.id;
    const { question, answer } = req.body;
    const faq = await Faq.findByIdAndUpdate(faqId, { question: question, Answer: answer } , {new:true})
    if (!faq) {
        res.status(StatusCodes.NOT_FOUND).json({ msg: 'not found' })
    }
    res.status(StatusCodes.OK).json({ msg: 'FAQ is updated', data: faq })
})

exports.deleteFaq = catchAsync(async (req, res) => {
    const faqId = req.params.id;
    const faq = await Faq.findByIdAndDelete(faqId)
    if (!faq) {
        res.status(StatusCodes.NOT_FOUND).json({ msg: 'not found' })
    }
    res.status(StatusCodes.OK).json({ msg: 'FAQ is updated', data: faq })
})