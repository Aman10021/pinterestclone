var express = require('express');
var router = express.Router();
const passport = require('passport');
const userModel = require('./users');
const postModel = require('./post');
const LocalStrategy = require('passport-local').Strategy;
const upload = require('./multer');


passport.use(new LocalStrategy(userModel.authenticate()));

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', {nav: false});
});

router.get('/register', function(req, res, next) {
  res.render('register', {nav: false});
});


router.get('/profile', isLoggedIn, async function(req, res, next) {
  const user = 
  await userModel
         .findById(req.user._id)
         .populate("posts")
  res.render('profile', {user, nav: true});
});


router.get('/show/posts', isLoggedIn, async function(req, res, next) {
  const user = 
  await userModel
         .findById(req.user._id)
         .populate("posts")
  res.render('show', {user, nav: true});
});

router.get('/feed', isLoggedIn, async function(req, res, next) {
  const user = await userModel.findById(req.user._id)
  const posts = await postModel.find()
  .populate("user")
  res.render('feed', {user, posts, nav: true});
});

router.get('/add', isLoggedIn, async function(req, res, next) {
  const user = await userModel.findById(req.user._id);
  res.render('add', {user, nav: true});
});

router.post('/createpost', isLoggedIn, upload.single("postimage"), async function(req, res, next) {
  const user = await userModel.findById(req.user._id);
  const post = await postModel.create({
    user: user._id,
    title: req.body.title,
    description: req.body.description,
    image: req.file.filename
  });
  user.posts.push(post._id);
  await user.save();
  res.redirect("/profile");
});

router.post('/fileupload', isLoggedIn, upload.single("image"), async  function(req, res, next) {
  const user = await userModel.findById(req.user._id);
  user.profileImage = req.file.filename;
  await user.save();
  res.redirect('/profile');
 });

router.post('/register', function(req, res, next) {
  const userdata = new userModel({
    username: req.body.username,
    email   : req.body.Email,
  });

  userModel.register(userdata, req.body.password)
   .then(function(registereduser) {
    passport.authenticate("local")(req, res, function () {
       res.redirect('/profile');
    })
   })
});

router.post("/login", passport.authenticate("local", {
 successRedirect: "/profile",
 failureRedirect: "/"
}), function (req, res) {})


router.get('/logout', function(req, res, next){
  req.logout(function(err) {
    if (err) { return next(err); }
    res.redirect('/');
  });
});


function isLoggedIn(req, res, next){
  if (req.isAuthenticated()) {
    return next ();
  }
  res.redirect("/");
}


module.exports = router;
